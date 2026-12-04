import { NextRequest, NextResponse } from "next/server";
import { getDatabaseEngineName, queryOne } from "@/lib/db";
import { buildOfficialReportPdf } from "@/lib/pdf-report";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const FILENAME =
  "Entrega_Oficial_Scrum_Vs_Waterfall_Kinetix_Activewear_Roger_Garcia.pdf";

export async function GET(req: NextRequest) {
  let stats: {
    productos: number;
    variantes: number;
    categorias: number;
    pedidos: number;
    usuarios: number;
    vips_activos: number;
  } | null = null;

  try {
    stats = await queryOne<{
      productos: number;
      variantes: number;
      categorias: number;
      pedidos: number;
      usuarios: number;
      vips_activos: number;
    }>(`
      SELECT
        (SELECT COUNT(*)::int FROM productos WHERE activo = TRUE) AS productos,
        (SELECT COUNT(*)::int FROM variantes_sku) AS variantes,
        (SELECT COUNT(*)::int FROM categorias) AS categorias,
        (SELECT COUNT(*)::int FROM pedidos) AS pedidos,
        (SELECT COUNT(*)::int FROM usuarios) AS usuarios,
        (SELECT COUNT(*)::int FROM suscripciones_vip WHERE estado = 'activa' AND fecha_fin > NOW()) AS vips_activos
    `);
  } catch (err) {
    console.error("PDF metadata query fallback:", err);
  }

  const pdfBytes = buildOfficialReportPdf({
    engineName: getDatabaseEngineName(),
    productos: Number(stats?.productos ?? 8),
    variantes: Number(stats?.variantes ?? 35),
    categorias: Number(stats?.categorias ?? 4),
    pedidos: Number(stats?.pedidos ?? 1),
    usuarios: Number(stats?.usuarios ?? 2),
    vipsActivos: Number(stats?.vips_activos ?? 1),
    generatedAtIso: new Date().toISOString(),
    commitSha: process.env.VERCEL_GIT_COMMIT_SHA ?? null,
  });

  const isDownload = req.nextUrl.searchParams.get("download") === "1";

  return new NextResponse(Buffer.from(pdfBytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `${isDownload ? "attachment" : "inline"}; filename="${FILENAME}"`,
      "Cache-Control": "no-store, max-age=0",
    },
  });
}
