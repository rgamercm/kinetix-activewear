import { NextRequest, NextResponse } from "next/server";
import { query, queryOne, transaction } from "@/lib/db";
import { jsonError, requireAdmin, requireUser } from "@/lib/api-helpers";

const VALID_STATES = [
  "pendiente",
  "pagado",
  "preparando",
  "enviado",
  "entregado",
  "cancelado",
];

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireUser();
  if ("errorResponse" in auth) return auth.errorResponse;

  const { id } = await context.params;
  const orderId = Number(id);
  const pedido = await queryOne<{
    id: number;
    codigo_orden: string;
    usuario_id: number;
    cliente_nombre: string;
    cliente_email: string;
    direccion_snapshot: Record<string, string>;
    cupon_codigo: string | null;
    subtotal_usd: string | number;
    descuento_vip_usd: string | number;
    descuento_cupon_usd: string | number;
    envio_usd: string | number;
    total_usd: string | number;
    estado: string;
    creado_en: string;
  }>(
    `SELECT p.*, u.nombre AS cliente_nombre, u.email AS cliente_email
     FROM pedidos p
     JOIN usuarios u ON u.id = p.usuario_id
     WHERE ${Number.isInteger(orderId) ? "p.id = $1" : "p.codigo_orden = $1"}`,
    [Number.isInteger(orderId) ? orderId : id]
  );

  if (!pedido) {
    return jsonError("Pedido no encontrado.", 404);
  }
  if (pedido.usuario_id !== auth.user.userId && auth.user.rol !== "admin") {
    return jsonError("No autorizado para consultar este pedido.", 403);
  }

  const [items, pago] = await Promise.all([
    query<{
      id: number;
      nombre_producto: string;
      sku: string;
      talla: string;
      color: string;
      cantidad: number;
      precio_unitario_usd: string | number;
      subtotal_usd: string | number;
    }>(
      `SELECT id, nombre_producto, sku, talla, color, cantidad, precio_unitario_usd, subtotal_usd
       FROM pedido_items WHERE pedido_id = $1 ORDER BY id ASC`,
      [pedido.id]
    ),
    queryOne<{
      id: number;
      metodo: string;
      monto_usd: string | number;
      moneda_local: string;
      monto_local: string | number;
      referencia: string;
      ultimos_4: string | null;
      banco: string | null;
      estado: string;
      comprobante_json: Record<string, unknown>;
      pagado_en: string;
    }>("SELECT * FROM pagos WHERE pedido_id = $1", [pedido.id]),
  ]);

  return NextResponse.json({
    pedido: {
      ...pedido,
      subtotal_usd: Number(pedido.subtotal_usd),
      descuento_vip_usd: Number(pedido.descuento_vip_usd),
      descuento_cupon_usd: Number(pedido.descuento_cupon_usd),
      envio_usd: Number(pedido.envio_usd),
      total_usd: Number(pedido.total_usd),
    },
    items: items.map((i) => ({
      ...i,
      precio_unitario_usd: Number(i.precio_unitario_usd),
      subtotal_usd: Number(i.subtotal_usd),
    })),
    pago: pago
      ? {
          ...pago,
          monto_usd: Number(pago.monto_usd),
          monto_local: Number(pago.monto_local),
        }
      : null,
  });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin();
  if ("errorResponse" in admin) return admin.errorResponse;

  try {
    const { id } = await context.params;
    const orderId = Number(id);
    if (!Number.isInteger(orderId) || orderId <= 0) {
      return jsonError("ID de pedido inválido.");
    }

    const body = await req.json();
    const rawEstado = body.estado ? String(body.estado) : null;
    const estadoPago = body.estadoPago ? String(body.estadoPago) : null;

    if (rawEstado && !VALID_STATES.includes(rawEstado)) {
      return jsonError("Estado de pedido inválido.");
    }
    if (
      estadoPago &&
      !["aprobado", "verificando", "rechazado"].includes(estadoPago)
    ) {
      return jsonError("Estado de pago inválido.");
    }

    await transaction(async (tx) => {
      const current = await tx.queryOne<{
        id: number;
        estado: string;
        stock_devuelto: boolean;
      }>(
        "SELECT id, estado, stock_devuelto FROM pedidos WHERE id = $1 FOR UPDATE",
        [orderId]
      );
      if (!current) {
        throw new Error("Pedido no encontrado.");
      }

      let nextEstado = rawEstado ?? current.estado;
      if (estadoPago === "rechazado") {
        nextEstado = "cancelado";
      } else if (estadoPago === "aprobado" && current.estado === "pendiente" && (!rawEstado || rawEstado === "pendiente")) {
        nextEstado = "pagado";
      }

      if (current.stock_devuelto && nextEstado !== "cancelado") {
        throw new Error(
          "No se puede reactivar una orden cancelada cuyo stock ya fue devuelto al inventario."
        );
      }

      let nextStockDevuelto = current.stock_devuelto;
      if (nextEstado === "cancelado" && !current.stock_devuelto) {
        const orderItems = await tx.query<{
          variante_id: number | null;
          cantidad: number;
        }>(
          "SELECT variante_id, cantidad FROM pedido_items WHERE pedido_id = $1",
          [orderId]
        );
        for (const item of orderItems) {
          if (item.variante_id) {
            await tx.execute(
              "UPDATE variantes_sku SET stock = stock + $1 WHERE id = $2",
              [Number(item.cantidad), item.variante_id]
            );
          }
        }
        nextStockDevuelto = true;
      }

      await tx.execute(
        "UPDATE pedidos SET estado = $1, stock_devuelto = $2 WHERE id = $3",
        [nextEstado, nextStockDevuelto, orderId]
      );

      if (estadoPago) {
        await tx.execute("UPDATE pagos SET estado = $1 WHERE pedido_id = $2", [
          estadoPago,
          orderId,
        ]);
      } else if (nextEstado === "cancelado") {
        await tx.execute(
          "UPDATE pagos SET estado = 'rechazado' WHERE pedido_id = $1 AND estado = 'verificando'",
          [orderId]
        );
      }
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : "No se pudo actualizar el pedido.";
    return jsonError(msg, 400);
  }
}
