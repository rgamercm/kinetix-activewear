import { NextRequest, NextResponse } from "next/server";
import { queryOne, transaction } from "@/lib/db";
import { getActiveVipSubscription, getOrCreateCartId } from "@/lib/domain";
import {
  calculateTotals,
  generateOrderCode,
  round2,
  type CouponRecord,
} from "@/lib/pricing";
import {
  validatePaymentInput,
  type PaymentInput,
} from "@/lib/payment-validation";
import { getOfficialBcvRate } from "@/lib/bcv";
import { jsonError, requireUser } from "@/lib/api-helpers";

export async function POST(req: NextRequest) {
  const auth = await requireUser();
  if ("errorResponse" in auth) return auth.errorResponse;

  try {
    const body = await req.json();
    const cuponCodigo =
      typeof body.cupon === "string" && body.cupon.trim()
        ? body.cupon.trim().toUpperCase()
        : null;

    const carritoId = await getOrCreateCartId({ userId: auth.user.userId });

    const cartRows = await queryOne<{ total: string | number }>(
      "SELECT COUNT(*)::int AS total FROM carrito_items WHERE carrito_id = $1",
      [carritoId]
    );
    if (!cartRows || Number(cartRows.total) === 0) {
      return jsonError("Tu carrito está vacío.", 400);
    }

    // Validar o crear dirección de envío
    let direccionId: number | null = body.direccionId
      ? Number(body.direccionId)
      : null;
    let direccionSnapshot: Record<string, string> | null = null;

    if (direccionId) {
      const dir = await queryOne<{
        id: number;
        alias: string;
        destinatario: string;
        telefono: string;
        ciudad: string;
        estado: string;
        linea_direccion: string;
        codigo_postal: string;
      }>(
        `SELECT id, alias, destinatario, telefono, ciudad, estado, linea_direccion, codigo_postal
         FROM direcciones WHERE id = $1 AND usuario_id = $2`,
        [direccionId, auth.user.userId]
      );
      if (!dir) {
        return jsonError("Dirección de envío no encontrada.", 404);
      }
      direccionSnapshot = {
        alias: dir.alias,
        destinatario: dir.destinatario,
        telefono: dir.telefono,
        ciudad: dir.ciudad,
        estado: dir.estado,
        linea_direccion: dir.linea_direccion,
        codigo_postal: dir.codigo_postal ?? "",
      };
    } else if (body.nuevaDireccion) {
      const nd = body.nuevaDireccion;
      const destinatario = String(nd.destinatario ?? auth.user.nombre).trim();
      const telefono = String(nd.telefono ?? "").trim();
      const ciudad = String(nd.ciudad ?? "").trim();
      const estado = String(nd.estado ?? "").trim();
      const lineaDireccion = String(nd.lineaDireccion ?? "").trim();
      const alias = String(nd.alias ?? "Envío").trim();
      const codigoPostal = String(nd.codigoPostal ?? "").trim();

      if (!destinatario || !telefono || !ciudad || !estado || lineaDireccion.length < 5) {
        return jsonError(
          "Completa todos los campos de la dirección de envío."
        );
      }
      direccionSnapshot = {
        alias,
        destinatario,
        telefono,
        ciudad,
        estado,
        linea_direccion: lineaDireccion,
        codigo_postal: codigoPostal,
      };
    } else {
      return jsonError("Selecciona o ingresa una dirección de envío.");
    }

    // Obtener tasa BCV oficial fuera de la transacción de base de datos
    const bcv = await getOfficialBcvRate();

    const result = await transaction(async (tx) => {
      if (!direccionId && direccionSnapshot) {
        const insertedDir = await tx.queryOne<{ id: number }>(
          `INSERT INTO direcciones (usuario_id, alias, destinatario, telefono, ciudad, estado, linea_direccion, codigo_postal, es_principal)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, FALSE)
           RETURNING id`,
          [
            auth.user.userId,
            direccionSnapshot.alias,
            direccionSnapshot.destinatario,
            direccionSnapshot.telefono,
            direccionSnapshot.ciudad,
            direccionSnapshot.estado,
            direccionSnapshot.linea_direccion,
            direccionSnapshot.codigo_postal,
          ]
        );
        direccionId = insertedDir?.id ?? null;
      }

      const items = await tx.query<{
        variante_id: number;
        cantidad: number;
        stock: number;
        sku: string;
        talla: string;
        color: string;
        producto_nombre: string;
        precio_usd: string | number;
      }>(
        `SELECT ci.variante_id, ci.cantidad, v.stock, v.sku, v.talla, v.color,
                p.nombre AS producto_nombre, p.precio_usd
         FROM carrito_items ci
         JOIN variantes_sku v ON v.id = ci.variante_id
         JOIN productos p ON p.id = v.producto_id
         WHERE ci.carrito_id = $1`,
        [carritoId]
      );

      if (items.length === 0) {
        throw new Error("Tu carrito está vacío.");
      }

      for (const item of items) {
        if (Number(item.cantidad) > Number(item.stock)) {
          throw new Error(
            `Stock insuficiente para ${item.producto_nombre} (${item.talla} / ${item.color}). Disponibles: ${item.stock}.`
          );
        }
      }

      const vip = await getActiveVipSubscription(auth.user.userId, tx);
      let couponRecord: CouponRecord | null = null;
      if (cuponCodigo) {
        const c = await tx.queryOne<{
          codigo: string;
          tipo: "porcentaje" | "fijo";
          valor: string | number;
          minimo_usd: string | number;
          activo: boolean;
          expira_en: string | null;
        }>(
          `SELECT codigo, tipo, valor, minimo_usd, activo, expira_en
           FROM cupones WHERE UPPER(codigo) = $1`,
          [cuponCodigo]
        );
        if (c) {
          couponRecord = {
            codigo: c.codigo,
            tipo: c.tipo,
            valor: Number(c.valor),
            minimo_usd: Number(c.minimo_usd),
            activo: Boolean(c.activo),
            expira_en: c.expira_en,
          };
        }
      }

      const totals = calculateTotals({
        items: items.map((i) => ({
          precioUsd: Number(i.precio_usd),
          cantidad: Number(i.cantidad),
        })),
        isVipActive: Boolean(vip),
        coupon: couponRecord,
        couponCodeInput: cuponCodigo,
      });

      const paymentCheck = validatePaymentInput(
        body.pago as PaymentInput,
        totals.totalUsd,
        bcv.tasaVes
      );
      if (!paymentCheck.ok) {
        throw new Error(paymentCheck.error);
      }

      const codigoOrden = generateOrderCode();
      const orderStatus =
        paymentCheck.data.estadoPago === "aprobado" ? "pagado" : "pendiente";

      const pedido = await tx.queryOne<{ id: number; codigo_orden: string; creado_en: string }>(
        `INSERT INTO pedidos (
           codigo_orden, usuario_id, direccion_id, direccion_snapshot, cupon_codigo,
           subtotal_usd, descuento_vip_usd, descuento_cupon_usd, envio_usd, total_usd, estado
         )
         VALUES ($1, $2, $3, $4::jsonb, $5, $6, $7, $8, $9, $10, $11)
         RETURNING id, codigo_orden, creado_en`,
        [
          codigoOrden,
          auth.user.userId,
          direccionId,
          JSON.stringify(direccionSnapshot),
          totals.cuponValido ? cuponCodigo : null,
          totals.subtotalUsd,
          totals.descuentoVipUsd,
          totals.descuentoCuponUsd,
          totals.envioUsd,
          totals.totalUsd,
          orderStatus,
        ]
      );

      if (!pedido) {
        throw new Error("No se pudo registrar el pedido.");
      }

      for (const item of items) {
        const unitPrice = Number(item.precio_usd);
        const qty = Number(item.cantidad);
        await tx.execute(
          `INSERT INTO pedido_items (pedido_id, variante_id, nombre_producto, sku, talla, color, cantidad, precio_unitario_usd, subtotal_usd)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
          [
            pedido.id,
            item.variante_id,
            item.producto_nombre,
            item.sku,
            item.talla,
            item.color,
            qty,
            unitPrice,
            round2(unitPrice * qty),
          ]
        );

        await tx.execute(
          `UPDATE variantes_sku SET stock = stock - $1 WHERE id = $2`,
          [qty, item.variante_id]
        );
      }

      await tx.execute(
        `INSERT INTO pagos (pedido_id, metodo, monto_usd, moneda_local, monto_local, referencia, ultimos_4, banco, estado, comprobante_json)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb)`,
        [
          pedido.id,
          paymentCheck.data.metodo,
          totals.totalUsd,
          paymentCheck.data.monedaLocal,
          paymentCheck.data.montoLocal,
          paymentCheck.data.referencia,
          paymentCheck.data.ultimos4,
          paymentCheck.data.banco,
          paymentCheck.data.estadoPago,
          JSON.stringify({
            ...paymentCheck.data.comprobanteJson,
            tasaBcv: bcv.tasaVes,
            fuenteBcv: bcv.fuente,
            fechaBcv: bcv.fechaActualizacion,
            codigo_orden: codigoOrden,
          }),
        ]
      );

      await tx.execute("DELETE FROM carrito_items WHERE carrito_id = $1", [
        carritoId,
      ]);

      return {
        pedidoId: pedido.id,
        codigoOrden: pedido.codigo_orden,
        creadoEn: pedido.creado_en,
        estado: orderStatus,
        totals,
        pago: paymentCheck.data,
      };
    });

    return NextResponse.json({ ok: true, ...result }, { status: 201 });
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : "Error procesando la compra.";
    return jsonError(msg, 400);
  }
}
