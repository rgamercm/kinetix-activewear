import { NextRequest, NextResponse } from "next/server";
import { query, transaction } from "@/lib/db";
import { jsonError, requireAdmin } from "@/lib/api-helpers";

export async function GET() {
  const admin = await requireAdmin();
  if ("errorResponse" in admin) return admin.errorResponse;

  const rows = await query<{
    id: number;
    usuario_id: number;
    cliente_nombre: string;
    cliente_email: string;
    plan: string;
    precio_usd: string | number;
    estado: string;
    metodo_pago: string;
    referencia_pago: string;
    banco: string | null;
    moneda_local: string;
    monto_local: string | number | null;
    tasa_bcv: string | number | null;
    comprobante_json: Record<string, unknown> | null;
    fecha_inicio: string;
    fecha_fin: string;
  }>(`
    SELECT s.id, s.usuario_id, u.nombre AS cliente_nombre, u.email AS cliente_email,
           s.plan, s.precio_usd, s.estado, s.metodo_pago, s.referencia_pago,
           s.banco, s.moneda_local, s.monto_local, s.tasa_bcv, s.comprobante_json,
           s.fecha_inicio, s.fecha_fin
    FROM suscripciones_vip s
    JOIN usuarios u ON u.id = s.usuario_id
    ORDER BY CASE WHEN s.estado = 'pendiente' THEN 0 ELSE 1 END, s.id DESC
    LIMIT 40
  `);

  return NextResponse.json({
    suscripciones: rows.map((r) => ({
      ...r,
      precio_usd: Number(r.precio_usd),
      monto_local: r.monto_local !== null ? Number(r.monto_local) : null,
      tasa_bcv: r.tasa_bcv !== null ? Number(r.tasa_bcv) : null,
      comprobante_json:
        typeof r.comprobante_json === "string"
          ? JSON.parse(r.comprobante_json)
          : r.comprobante_json ?? {},
    })),
  });
}

export async function PATCH(req: NextRequest) {
  const admin = await requireAdmin();
  if ("errorResponse" in admin) return admin.errorResponse;

  try {
    const body = await req.json();
    const suscripcionId = Number(body.suscripcionId);
    const accion = String(body.accion ?? "");

    if (!Number.isInteger(suscripcionId) || suscripcionId <= 0) {
      return jsonError("ID de suscripción inválido.");
    }
    if (!["aprobar", "rechazar"].includes(accion)) {
      return jsonError("Acción inválida (usa aprobar o rechazar).");
    }

    await transaction(async (tx) => {
      const sub = await tx.queryOne<{
        id: number;
        usuario_id: number;
        plan: string;
        estado: string;
      }>(
        "SELECT id, usuario_id, plan, estado FROM suscripciones_vip WHERE id = $1 FOR UPDATE",
        [suscripcionId]
      );
      if (!sub) {
        throw new Error("Suscripción no encontrada.");
      }
      if (sub.estado !== "pendiente") {
        throw new Error("Solo se pueden conciliar suscripciones en estado pendiente.");
      }

      if (accion === "aprobar") {
        const dias = sub.plan === "trimestral" ? 90 : 30;
        const fechaFin = new Date(
          Date.now() + dias * 24 * 60 * 60 * 1000
        ).toISOString();

        await tx.execute(
          `UPDATE suscripciones_vip SET estado = 'cancelada'
           WHERE usuario_id = $1 AND estado = 'activa' AND id <> $2`,
          [sub.usuario_id, sub.id]
        );

        await tx.execute(
          `UPDATE suscripciones_vip
           SET estado = 'activa', fecha_inicio = NOW(), fecha_fin = $1
           WHERE id = $2`,
          [fechaFin, sub.id]
        );
      } else {
        await tx.execute(
          "UPDATE suscripciones_vip SET estado = 'rechazada' WHERE id = $1",
          [sub.id]
        );
      }
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : "No se pudo actualizar la suscripción.";
    return jsonError(msg, 400);
  }
}
