"use client";

import React from "react";
import { CreditCard, Smartphone, Building2, Coins, ShieldCheck } from "lucide-react";
import type { PaymentInput, PaymentMethod } from "@/lib/payment-validation";
import { useStore } from "./StoreContext";

export function PaymentMethodForm({
  value,
  onChange,
  totalUsd,
}: {
  value: PaymentInput;
  onChange: (next: PaymentInput) => void;
  totalUsd: number;
}) {
  const { bcvRate, bcvInfo } = useStore();
  const methods: Array<{
    id: PaymentMethod;
    label: string;
    sub: string;
    icon: React.ReactNode;
  }> = [
    {
      id: "tarjeta",
      label: "Tarjeta",
      sub: "Aprobación instantánea",
      icon: <CreditCard className="w-4 h-4" />,
    },
    {
      id: "pago_movil",
      label: "Pago Móvil",
      sub: "Verificación Admin",
      icon: <Smartphone className="w-4 h-4" />,
    },
    {
      id: "transferencia",
      label: "Transferencia",
      sub: "Verificación Admin",
      icon: <Building2 className="w-4 h-4" />,
    },
    {
      id: "cripto_usdt",
      label: "USDT",
      sub: "Verificación Admin",
      icon: <Coins className="w-4 h-4" />,
    },
  ];

  const montoBs = (totalUsd * bcvRate).toLocaleString("es-VE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const formattedRate = bcvRate.toLocaleString("es-VE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const setField = (patch: Partial<PaymentInput>) => {
    onChange({ ...value, ...patch });
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {methods.map((m) => {
          const active = value.metodo === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setField({ metodo: m.id })}
              className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                active
                  ? "bg-[#0B0F19] border-[#0B0F19] text-white shadow-md"
                  : "bg-white border-slate-200 hover:border-slate-400 text-slate-800"
              }`}
            >
              <div
                className={`mb-1.5 ${
                  active ? "text-[#C3F53C]" : "text-slate-700"
                }`}
              >
                {m.icon}
              </div>
              <p className="text-xs font-extrabold">{m.label}</p>
              <p
                className={`text-[10px] ${
                  active ? "text-slate-300" : "text-slate-500"
                }`}
              >
                {m.sub}
              </p>
            </button>
          );
        })}
      </div>

      {value.metodo === "tarjeta" && (
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700">
              Pasarela Simulada SSL (Validación Luhn)
            </span>
            <button
              type="button"
              onClick={() =>
                setField({
                  numeroTarjeta: "4532 0151 1283 0366",
                  titular: "Camila Mendoza",
                  expiracion: "12/29",
                  cvv: "842",
                })
              }
              className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-[#0B0F19] text-[#C3F53C] cursor-pointer"
            >
              Rellenar tarjeta prueba
            </button>
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600 block mb-1">
              Número de Tarjeta
            </label>
            <input
              type="text"
              inputMode="numeric"
              value={value.numeroTarjeta ?? ""}
              onChange={(e) => setField({ numeroTarjeta: e.target.value })}
              placeholder="4532 0151 1283 0366"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-mono focus:outline-none focus:border-slate-900"
              required
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600 block mb-1">
              Nombre del Titular
            </label>
            <input
              type="text"
              value={value.titular ?? ""}
              onChange={(e) => setField({ titular: e.target.value })}
              placeholder="Como aparece en la tarjeta"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:border-slate-900"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-600 block mb-1">
                Expiración (MM/AA)
              </label>
              <input
                type="text"
                value={value.expiracion ?? ""}
                onChange={(e) => setField({ expiracion: e.target.value })}
                placeholder="12/29"
                maxLength={5}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-mono focus:outline-none focus:border-slate-900"
                required
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 block mb-1">
                CVV
              </label>
              <input
                type="password"
                inputMode="numeric"
                value={value.cvv ?? ""}
                onChange={(e) => setField({ cvv: e.target.value })}
                placeholder="842"
                maxLength={4}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-mono focus:outline-none focus:border-slate-900"
                required
              />
            </div>
          </div>
        </div>
      )}

      {value.metodo === "pago_movil" && (
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
          <div className="p-3 rounded-xl bg-white border border-slate-200 text-xs space-y-1">
            <p className="font-bold text-slate-900">
              Datos para Pago Móvil Kinetix Activewear
            </p>
            <p className="text-slate-600">
              Banco: <strong>Banesco (0134)</strong> · RIF: <strong>J-50192837-4</strong> · Tel:{" "}
              <strong>0414-7001122</strong>
            </p>
            <p className="text-emerald-700 font-bold">
              Monto exacto en Bs.: Bs. {montoBs} (Tasa {bcvInfo.esEnVivo ? "BCV del día" : "ref."}: {formattedRate} Bs/$)
            </p>
            <p className="text-amber-700 font-semibold">
              Nota: Al pagar con Pago Móvil, la orden o suscripción VIP queda en revisión hasta conciliación del Administrador.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-600 block mb-1">
                Banco Emisor
              </label>
              <select
                value={value.banco ?? "Banesco"}
                onChange={(e) => setField({ banco: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm"
              >
                <option value="Banesco">Banesco</option>
                <option value="Mercantil">Mercantil</option>
                <option value="Banco de Venezuela">Banco de Venezuela</option>
                <option value="Provincial">BBVA Provincial</option>
                <option value="BNC">BNC</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 block mb-1">
                Teléfono Emisor
              </label>
              <input
                type="text"
                value={value.telefonoPago ?? ""}
                onChange={(e) => setField({ telefonoPago: e.target.value })}
                placeholder="04241234567"
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-mono"
                required
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 block mb-1">
                N° Referencia (6+ dígitos)
              </label>
              <input
                type="text"
                value={value.referencia ?? ""}
                onChange={(e) => setField({ referencia: e.target.value })}
                placeholder="948271"
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-mono"
                required
              />
            </div>
          </div>
        </div>
      )}

      {value.metodo === "transferencia" && (
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
          <div className="p-3 rounded-xl bg-white border border-slate-200 text-xs space-y-1">
            <p className="font-bold text-slate-900">
              Cuenta Corriente Kinetix Activewear C.A.
            </p>
            <p className="font-mono text-slate-600">
              0134-0942-11-0942008812 · Banesco · Monto: ${totalUsd.toFixed(2)}
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-600 block mb-1">
                Banco de Origen
              </label>
              <input
                type="text"
                value={value.banco ?? ""}
                onChange={(e) => setField({ banco: e.target.value })}
                placeholder="Ej. Mercantil / Zelle / Banesco"
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm"
                required
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 block mb-1">
                Comprobante / Referencia
              </label>
              <input
                type="text"
                value={value.referencia ?? ""}
                onChange={(e) => setField({ referencia: e.target.value })}
                placeholder="TRF-882190"
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-mono"
                required
              />
            </div>
          </div>
        </div>
      )}

      {value.metodo === "cripto_usdt" && (
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
          <div className="p-3 rounded-xl bg-white border border-slate-200 text-xs space-y-1">
            <p className="font-bold text-slate-900">
              Pago en USDT (${totalUsd.toFixed(2)} USDT) · Verificación Admin
            </p>
            <p className="font-mono text-slate-600 break-all">
              Wallet TRC20: TX9KinetixActivewearVaultDemo882190
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-600 block mb-1">
                Red
              </label>
              <select
                value={value.redCripto ?? "TRC20"}
                onChange={(e) => setField({ redCripto: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm"
              >
                <option value="TRC20">TRON (TRC20)</option>
                <option value="BEP20">BNB Smart Chain (BEP20)</option>
                <option value="Binance Pay">Binance Pay ID</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 block mb-1">
                TxID / Hash de Operación
              </label>
              <input
                type="text"
                value={value.referencia ?? ""}
                onChange={(e) => setField({ referencia: e.target.value })}
                placeholder="0x99a8b7c6d5e4..."
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-mono"
                required
              />
            </div>
          </div>
        </div>
      )}

      <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
        Pasarela académica segura: no almacenamos CVV ni datos bancarios reales
        en PostgreSQL.
      </p>
    </div>
  );
}
