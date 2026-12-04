import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { jsonError, requireUser } from "@/lib/api-helpers";

export async function GET(req: NextRequest) {
  const auth = await requireUser();
  if ("errorResponse" in auth) return auth.errorResponse;

  const isAdminScope = req.nextUrl.searchParams.get("scope") === "admin";
  if (isAdminScope && auth.user.rol !== "admin") {
    return jsonError("Acceso restringido a administradores.", 403);
  }

  const rows = await query<{
    id: number;
    codigo_orden: string;
    usuario_id: number;
    cliente_nombre: string;
    cliente_email: string;
    subtotal_usd: string | number;
    descuento_vip_usd: string | number;
    descuento_cupon_usd: string | number;
    envio_usd: string | number;
    total_usd: string | number;
    estado: string;
    creado_en: string;
    metodo_pago: string | null;
    referencia_pago: string | null;
    estado_pago: string | null;
    banco_pago: string | null;
    moneda_local: string | null;
    monto_local: string | number | null;
    ultimos_4: string | null;
    comprobante_json: Record<string, unknown> | null;
    total_items: string | number;
  }>(
    `SELECT p.id, p.codigo_orden, p.usuario_id, u.nombre AS cliente_nombre, u.email AS cliente_email,
            p.subtotal_usd, p.descuento_vip_usd, p.descuento_cupon_usd, p.envio_usd, p.total_usd,
            p.estado, p.creado_en,
            pg.metodo AS metodo_pago, pg.referencia AS referencia_pago, pg.estado AS estado_pago,
            pg.banco AS banco_pago, pg.moneda_local, pg.monto_local, pg.ultimos_4, pg.comprobante_json,
            COALESCE((SELECT SUM(pi.cantidad)::int FROM pedido_items pi WHERE pi.pedido_id = p.id), 0) AS total_items
     FROM pedidos p
     JOIN usuarios u ON u.id = p.usuario_id
     LEFT JOIN pagos pg ON pg.pedido_id = p.id
     ${isAdminScope ? "" : "WHERE p.usuario_id = $1"}
     ORDER BY CASE WHEN pg.estado = 'verificando' THEN 0 ELSE 1 END, p.creado_en DESC`,
    isAdminScope ? [] : [auth.user.userId]
  );

  return NextResponse.json({
    pedidos: rows.map((r) => ({
      ...r,
      subtotal_usd: Number(r.subtotal_usd),
      descuento_vip_usd: Number(r.descuento_vip_usd),
      descuento_cupon_usd: Number(r.descuento_cupon_usd),
      envio_usd: Number(r.envio_usd),
      total_usd: Number(r.total_usd),
      monto_local: r.monto_local !== null ? Number(r.monto_local) : null,
      total_items: Number(r.total_items),
      comprobante_json:
        typeof r.comprobante_json === "string"
          ? JSON.parse(r.comprobante_json)
          : r.comprobante_json ?? {},
    })),
  });
}
