import { NextRequest, NextResponse } from "next/server";
import { execute, query, queryOne, transaction } from "@/lib/db";
import {
  getActiveVipSubscription,
  getPendingVipSubscription,
} from "@/lib/domain";
import {
  validatePaymentInput,
  type PaymentInput,
} from "@/lib/payment-validation";
import { getOfficialBcvRate } from "@/lib/bcv";
import { jsonError, requireUser } from "@/lib/api-helpers";

const VIP_PLANS = {
  mensual: { precioUsd: 14.99, dias: 30 },
  trimestral: { precioUsd: 39.99, dias: 90 },
} as const;

export async function GET() {
  const auth = await requireUser();
  if ("errorResponse" in auth) return auth.errorResponse;

  const [activa, pendiente, historial] = await Promise.all([
    getActiveVipSubscription(auth.user.userId),
    getPendingVipSubscription(auth.user.userId),
    query(
      `SELECT id, plan, precio_usd, descuento_pct, envio_gratis, estado, metodo_pago, referencia_pago,
              banco, moneda_local, monto_local, tasa_bcv, fecha_inicio, fecha_fin
       FROM suscripciones_vip
       WHERE usuario_id = $1
       ORDER BY id DESC`,
      [auth.user.userId]
    ),
  ]);

  return NextResponse.json({ activa, pendiente, historial });
}

export async function POST(req: NextRequest) {
  const auth = await requireUser();
  if ("errorResponse" in auth) return auth.errorResponse;

  try {
    const body = await req.json();
    const planKey = body.plan === "trimestral" ? "trimestral" : "mensual";
    const plan = VIP_PLANS[planKey];

    const bcv = await getOfficialBcvRate();
    const paymentCheck = validatePaymentInput(
      body.pago as PaymentInput,
      plan.precioUsd,
      bcv.tasaVes
    );
    if (!paymentCheck.ok) {
      return jsonError(paymentCheck.error, 400);
    }

    // Regla confirmada: VIP instantánea solo con Tarjeta; en revisión Admin para Pago Móvil / Transf. / USDT
    const isInstant = paymentCheck.data.estadoPago === "aprobado";
    const estadoInicial = isInstant ? "activa" : "pendiente";

    const fechaFin = new Date(
      Date.now() + plan.dias * 24 * 60 * 60 * 1000
    ).toISOString();

    const sub = await transaction(async (tx) => {
      if (isInstant) {
        await tx.execute(
          `UPDATE suscripciones_vip SET estado = 'cancelada'
           WHERE usuario_id = $1 AND estado = 'activa'`,
          [auth.user.userId]
        );
      }

      return tx.queryOne(
        `INSERT INTO suscripciones_vip (
           usuario_id, plan, precio_usd, descuento_pct, envio_gratis, estado,
           metodo_pago, referencia_pago, banco, moneda_local, monto_local, tasa_bcv, comprobante_json, fecha_fin
         )
         VALUES ($1, $2, $3, 15, TRUE, $4, $5, $6, $7, $8, $9, $10, $11::jsonb, $12)
         RETURNING id, plan, precio_usd, descuento_pct, envio_gratis, estado,
                   metodo_pago, referencia_pago, banco, moneda_local, monto_local, tasa_bcv, fecha_inicio, fecha_fin`,
        [
          auth.user.userId,
          planKey,
          plan.precioUsd,
          estadoInicial,
          paymentCheck.data.metodo,
          paymentCheck.data.referencia,
          paymentCheck.data.banco,
          paymentCheck.data.monedaLocal,
          paymentCheck.data.montoLocal,
          bcv.tasaVes,
          JSON.stringify({
            ...paymentCheck.data.comprobanteJson,
            tasaBcv: bcv.tasaVes,
            fuenteBcv: bcv.fuente,
          }),
          fechaFin,
        ]
      );
    });

    return NextResponse.json(
      {
        ok: true,
        isInstant,
        message: isInstant
          ? "¡Membresía Club Kinetix VIP activada! Ya tienes 15% OFF."
          : "Comprobante recibido. Tu membresía VIP quedó pendiente de revisión por un administrador.",
        suscripcion: sub,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/suscripcion error:", err);
    return jsonError("Error procesando suscripción Club Kinetix VIP.", 500);
  }
}

export async function DELETE() {
  const auth = await requireUser();
  if ("errorResponse" in auth) return auth.errorResponse;

  const active = await queryOne<{ id: number }>(
    `SELECT id FROM suscripciones_vip WHERE usuario_id = $1 AND estado = 'activa' LIMIT 1`,
    [auth.user.userId]
  );
  if (!active) {
    return jsonError("No tienes una membresía VIP activa.", 404);
  }

  await execute(
    "UPDATE suscripciones_vip SET estado = 'cancelada' WHERE id = $1",
    [active.id]
  );
  return NextResponse.json({ ok: true });
}
