import { NextResponse } from "next/server";
import { query, queryOne } from "@/lib/db";
import { requireAdmin } from "@/lib/api-helpers";

export async function GET() {
  const admin = await requireAdmin();
  if ("errorResponse" in admin) return admin.errorResponse;

  const [kpis, stockBajo, ventasPorCategoria] = await Promise.all([
    queryOne<{
      ingresos_totales_usd: string | number;
      total_pedidos: string | number;
      pedidos_pendientes: string | number;
      pagos_verificando: string | number;
      vips_pendientes: string | number;
      vips_activos: string | number;
      total_productos: string | number;
      total_usuarios: string | number;
    }>(`
      SELECT
        COALESCE((SELECT SUM(total_usd) FROM pedidos WHERE estado <> 'cancelado'), 0) AS ingresos_totales_usd,
        (SELECT COUNT(*)::int FROM pedidos) AS total_pedidos,
        (SELECT COUNT(*)::int FROM pedidos WHERE estado IN ('pendiente', 'pagado', 'preparando')) AS pedidos_pendientes,
        (SELECT COUNT(*)::int FROM pagos WHERE estado = 'verificando') AS pagos_verificando,
        (SELECT COUNT(*)::int FROM suscripciones_vip WHERE estado = 'pendiente') AS vips_pendientes,
        (SELECT COUNT(*)::int FROM suscripciones_vip WHERE estado = 'activa' AND fecha_fin > NOW()) AS vips_activos,
        (SELECT COUNT(*)::int FROM productos WHERE activo = TRUE) AS total_productos,
        (SELECT COUNT(*)::int FROM usuarios) AS total_usuarios
    `),
    query<{
      id: number;
      sku: string;
      talla: string;
      color: string;
      stock: number;
      producto_nombre: string;
      producto_slug: string;
    }>(`
      SELECT v.id, v.sku, v.talla, v.color, v.stock, p.nombre AS producto_nombre, p.slug AS producto_slug
      FROM variantes_sku v
      JOIN productos p ON p.id = v.producto_id
      WHERE p.activo = TRUE AND v.stock <= 10
      ORDER BY v.stock ASC, p.nombre ASC
      LIMIT 12
    `),
    query<{
      categoria: string;
      unidades: string | number;
      ingresos_usd: string | number;
    }>(`
      SELECT c.nombre AS categoria,
             COALESCE(SUM(pi.cantidad), 0)::int AS unidades,
             COALESCE(SUM(pi.subtotal_usd), 0) AS ingresos_usd
      FROM categorias c
      LEFT JOIN productos p ON p.categoria_id = c.id
      LEFT JOIN variantes_sku v ON v.producto_id = p.id
      LEFT JOIN pedido_items pi ON pi.variante_id = v.id
      GROUP BY c.id, c.nombre
      ORDER BY ingresos_usd DESC
    `),
  ]);

  return NextResponse.json({
    kpis: kpis
      ? {
          ingresosTotalesUsd: Number(kpis.ingresos_totales_usd),
          totalPedidos: Number(kpis.total_pedidos),
          pedidosPendientes: Number(kpis.pedidos_pendientes),
          pagosVerificando: Number(kpis.pagos_verificando),
          vipsPendientes: Number(kpis.vips_pendientes),
          vipsActivos: Number(kpis.vips_activos),
          totalProductos: Number(kpis.total_productos),
          totalUsuarios: Number(kpis.total_usuarios),
        }
      : null,
    stockBajo: stockBajo.map((s) => ({ ...s, stock: Number(s.stock) })),
    ventasPorCategoria: ventasPorCategoria.map((v) => ({
      categoria: v.categoria,
      unidades: Number(v.unidades),
      ingresosUsd: Number(v.ingresos_usd),
    })),
  });
}
