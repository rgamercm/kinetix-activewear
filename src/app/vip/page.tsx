"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Crown, Check, Sparkles, ArrowRight, XCircle } from "lucide-react";
import { useStore } from "@/components/StoreContext";
import { PaymentMethodForm } from "@/components/PaymentMethodForm";
import type { PaymentInput } from "@/lib/payment-validation";

export default function VipPage() {
  const { user, refreshAuth, refreshCart, notify, formatPrice } = useStore();
  const [plan, setPlan] = useState<"mensual" | "trimestral">("mensual");
  const [pago, setPago] = useState<PaymentInput>({
    metodo: "tarjeta",
    numeroTarjeta: "",
    titular: "",
    expiracion: "",
    cvv: "",
    banco: "Banesco",
  });
  const [submitting, setSubmitting] = useState(false);

  const planPrice = plan === "mensual" ? 14.99 : 39.99;

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      notify("Inicia sesión primero para activar Club Kinetix VIP.", "err");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/suscripcion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan, pago }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || "No se pudo activar la membresía.", "err");
        return;
      }
      await refreshAuth();
      await refreshCart();
      if (data.isInstant) {
        notify("¡Membresía Club Kinetix VIP activada! Ya tienes 15% OFF.");
      } else {
        notify(
          data.message ||
            "Solicitud VIP en revisión. Administración validará tu pago pronto."
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = async () => {
    setSubmitting(true);
    try {
      const res = await fetch("/api/suscripcion", { method: "DELETE" });
      if (res.ok) {
        await refreshAuth();
        await refreshCart();
        notify("Suscripción VIP cancelada.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div className="rounded-3xl bg-[#0B0F19] text-white p-8 sm:p-10 space-y-4 relative overflow-hidden">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C3F53C]/15 text-[#C3F53C] text-xs font-bold">
          <Crown className="w-4 h-4" />
          MODELO DE SUSCRIPCIÓN RECURRENTE · CLUB KINETIX
        </div>
        <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
          Entrena como miembro VIP y ahorra en cada pedido
        </h1>
        <p className="text-sm sm:text-base text-slate-300 max-w-2xl">
          Nuestra membresía aplica automáticamente en PostgreSQL un{" "}
          <strong className="text-[#C3F53C]">15% de descuento directo</strong>{" "}
          sobre todo el catálogo más{" "}
          <strong className="text-white">envío gratuito sin mínimo</strong>.
        </p>
      </div>

      {user?.vip && (
        <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="font-black text-emerald-950 flex items-center gap-2">
              <Crown className="w-5 h-5 text-amber-500" />
              Tienes Club Kinetix VIP activo (Plan {user.vip.plan})
            </p>
            <p className="text-xs text-emerald-800">
              Vigente hasta:{" "}
              <strong>
                {new Date(user.vip.fecha_fin).toLocaleDateString("es-VE")}
              </strong>{" "}
              · 15% OFF y envío gratis activos en tu carrito.
            </p>
          </div>
          <button
            type="button"
            onClick={handleCancel}
            disabled={submitting}
            className="px-4 py-2 rounded-xl border border-rose-300 text-rose-700 hover:bg-rose-100 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <XCircle className="w-4 h-4" />
            Cancelar suscripción
          </button>
        </div>
      )}

      {user?.pendingVip && (
        <div className="p-6 rounded-2xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="font-black text-amber-950 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-600" />
              Solicitud Club VIP en Revisión (Plan {user.pendingVip.plan})
            </p>
            <p className="text-xs text-amber-900">
              Método:{" "}
              <strong className="uppercase">{user.pendingVip.metodo_pago}</strong>{" "}
              · Ref:{" "}
              <strong className="font-mono">{user.pendingVip.referencia_pago}</strong>
              {user.pendingVip.banco ? ` · ${user.pendingVip.banco}` : ""}
              {user.pendingVip.moneda_local === "VES" && user.pendingVip.monto_local
                ? ` · Bs. ${Number(user.pendingVip.monto_local).toLocaleString("es-VE", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}`
                : ""}
              . El Administrador aprobará tu membresía tras conciliar el comprobante.
            </p>
          </div>
          <span className="px-3 py-1.5 rounded-full bg-amber-200/80 text-amber-950 text-xs font-extrabold uppercase shrink-0">
            Pendiente Admin
          </span>
        </div>
      )}

      {/* Plans */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {[
          {
            key: "mensual" as const,
            title: "Plan Mensual Flex",
            price: 14.99,
            period: "/ mes",
            badge: "Popular",
            perks: [
              "15% OFF automático en todo el catálogo",
              "Envío gratuito prioritario sin mínimo de compra",
              "Acumulable con cupones de temporada",
              "Cancela en cualquier momento",
            ],
          },
          {
            key: "trimestral" as const,
            title: "Plan Trimestral Pro",
            price: 39.99,
            period: "/ 3 meses",
            badge: "Ahorras $5",
            perks: [
              "Todos los beneficios del Plan Mensual",
              "90 días continuos de 15% OFF + envío gratis",
              "Acceso anticipado a colecciones limitadas",
              "Soporte prioritario en cambios de talla",
            ],
          },
        ].map((p) => {
          const active = plan === p.key;
          return (
            <div
              key={p.key}
              onClick={() => setPlan(p.key)}
              className={`p-6 rounded-3xl border-2 transition-all cursor-pointer ${
                active
                  ? "border-[#0B0F19] bg-white shadow-xl"
                  : "border-slate-200 bg-white/70 hover:border-slate-400"
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-lg font-black text-slate-950">{p.title}</h2>
                <span className="px-2.5 py-1 rounded-full bg-[#0B0F19] text-[#C3F53C] text-[11px] font-bold">
                  {p.badge}
                </span>
              </div>
              <div className="mb-4">
                <span className="text-3xl font-black text-slate-950">
                  {formatPrice(p.price)}
                </span>{" "}
                <span className="text-xs text-slate-500">{p.period}</span>
              </div>
              <ul className="space-y-2 text-xs text-slate-700">
                {p.perks.map((perk) => (
                  <li key={perk} className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                    {perk}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      {/* Activation Form */}
      <form
        onSubmit={handleSubscribe}
        className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-5 shadow-sm"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-lg font-black text-slate-950 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-500" />
              Activar Plan {plan === "mensual" ? "Mensual" : "Trimestral"}
            </h2>
            <p className="text-xs text-slate-500">
              Total a procesar: <strong>{formatPrice(planPrice)}</strong> ·{" "}
              <span className="text-slate-700 font-semibold">
                Tarjeta activa VIP al instante; Pago Móvil, Transferencia y USDT pasan a revisión Admin.
              </span>
            </p>
          </div>
          {!user && (
            <Link
              href="/auth"
              className="px-4 py-2 rounded-xl bg-amber-100 text-amber-950 text-xs font-extrabold hover:bg-amber-200"
            >
              Inicia sesión para suscribirte →
            </Link>
          )}
        </div>

        <PaymentMethodForm
          value={pago}
          onChange={setPago}
          totalUsd={planPrice}
        />

        <button
          type="submit"
          disabled={submitting || !user}
          className="w-full py-3.5 rounded-xl bg-[#0B0F19] hover:bg-slate-800 disabled:bg-slate-300 text-[#C3F53C] disabled:text-slate-500 font-extrabold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          {submitting
            ? "Procesando suscripción..."
            : `Confirmar Suscripción VIP (${formatPrice(planPrice)})`}
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
