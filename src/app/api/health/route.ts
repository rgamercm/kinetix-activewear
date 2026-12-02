import { NextResponse } from "next/server";
import { getDatabaseEngineName, queryOne } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const stats = await queryOne<{
      productos: number;
      variantes: number;
      categorias: number;
      pedidos: number;
    }>(`
      SELECT
        (SELECT COUNT(*)::int FROM productos WHERE activo = TRUE) AS productos,
        (SELECT COUNT(*)::int FROM variantes_sku) AS variantes,
        (SELECT COUNT(*)::int FROM categorias) AS categorias,
        (SELECT COUNT(*)::int FROM pedidos) AS pedidos
    `);

    return NextResponse.json({
      ok: true,
      engine: getDatabaseEngineName(),
      stats,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error("Health check error:", err);
    return NextResponse.json(
      { ok: false, error: "Error conectando con la base de datos." },
      { status: 500 }
    );
  }
}
