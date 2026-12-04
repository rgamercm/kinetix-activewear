"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Printer,
  PackageCheck,
  Truck,
  CreditCard,
  MapPin,
} from "lucide-react";
import { useStore } from "@/components/StoreContext";

interface OrderDetailData {
  pedido: {
    id: number;
    codigo_orden: string;
    cliente_nombre: string;
    cliente_email: string;
    direccion_snapshot: Record<string, string>;
    cupon_codigo: string | null;
    subtotal_usd: number;
    descuento_vip_usd: number;
    descuento_cupon_usd: number;
    envio_usd: number;
    total_usd: number;
    estado: string;
    creado_en: string;
  };
  items: Array<{
    id: number;
    nombre_producto: string;
    sku: string;
    talla: string;
    color: string;
    cantidad: number;
    precio_unitario_usd: number;
    subtotal_usd: number;
  }>;
  pago: {
    metodo: string;
    monto_usd: number;
    moneda_local: string;
    monto_local: number;
    referencia: string;
    ultimos_4: string | null;
    banco: string | null;
    estado: string;
    pagado_en: string;
    comprobante_json?: {
      tasaBcv?: number;
      montoVes?: number;
      telefonoPago?: string;
    } | null;
  } | null;
}

const TIMELINE_STEPS = [
  "pendiente",
  "pagado",
  "preparando",
  "enviado",
  "entregado",
];

export default function PedidoDetailPage() {
  const params = useParams<{ id: string }>();
  const { formatPrice } = useStore();
  const [data, setData] = useState<OrderDetailData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!params?.id) return;
    fetch(`/api/pedidos/${params.id}`, { cache: "no-store" })
      .then(async (r) => {
        const j = await r.json();
        if (!r.ok) throw new Error(j.error || "No se pudo cargar el pedido.");
        setData(j);
      })
      .catch((e: Error) => setError(e.message));
  }, [params?.id]);

  if (error) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <p className="font-bold text-rose-600">{error}</p>
        <Link href="/perfil" className="text-sm font-bold underline">
          Volver a Mis Pedidos
        </Link>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center text-sm text-slate-500">
        Cargando comprobante de orden...
      </div>
    );
  }

  const { pedido, items, pago } = data;
  const activeStepIdx = TIMELINE_STEPS.indexOf(pedido.estado);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="no-print flex items-center justify-between">
        <Link
          href="/perfil"
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-slate-950"
        >
          <ArrowLeft className="w-4 h-4" />
          Mis Pedidos
        </Link>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0B0F19] text-[#C3F53C] text-xs font-extrabold cursor-pointer"
        >
          <Printer className="w-4 h-4" />
          Imprimir / Guardar PDF
        </button>
      </div>

      {/* Receipt Container */}
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="bg-[#0B0F19] text-white p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#C3F53C] flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> Comprobante Electrónico Oficial
            </p>
            <h1 className="text-2xl sm:text-3xl font-black font-mono mt-1">
              {pedido.codigo_orden}
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Emitido el {new Date(pedido.creado_en).toLocaleString("es-VE")} ·{" "}
              {pedido.cliente_nombre} ({pedido.cliente_email})
            </p>
          </div>
          <div className="text-right">
            <span className="px-3 py-1 rounded-full bg-[#C3F53C] text-[#0B0F19] text-xs font-black uppercase">
              Estado: {pedido.estado}
            </span>
            <p className="text-2xl font-black mt-2">
              {formatPrice(pedido.total_usd)}
            </p>
          </div>
        </div>

        <div className="p-6 sm:p-8 space-y-8">
          {pago?.estado === "verificando" && pedido.estado !== "cancelado" && (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-950 space-y-1">
              <p className="font-black uppercase tracking-wide text-amber-800">
                Pago en Verificación Administrativa
              </p>
              <p>
                Tu comprobante (<strong className="uppercase">{pago.metodo}</strong> · Ref.{" "}
                <strong className="font-mono">{pago.referencia}</strong>) se encuentra en revisión.
                Cuando el Administrador lo concilie, tu orden avanzará automáticamente a{" "}
                <strong>pagado</strong>.
              </p>
            </div>
          )}

          {(pedido.estado === "cancelado" || pago?.estado === "rechazado") && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-950 space-y-1">
              <p className="font-black uppercase tracking-wide text-rose-800">
                Orden Cancelada / Pago Rechazado
              </p>
              <p>
                Esta compra fue cancelada o su referencia de pago fue rechazada. Las unidades
                reservadas fueron reintegradas automáticamente al inventario.
              </p>
            </div>
          )}

          {/* Timeline */}
          {pedido.estado !== "cancelado" && (
            <div>
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-1.5">
                <Truck className="w-4 h-4" /> Seguimiento de Entrega
              </h2>
              <div className="grid grid-cols-5 gap-2">
                {TIMELINE_STEPS.map((st, idx) => {
                  const done = idx <= activeStepIdx;
                  return (
                    <div key={st} className="text-center space-y-1.5">
                      <div
                        className={`h-2 rounded-full ${
                          done ? "bg-emerald-500" : "bg-slate-200"
                        }`}
                      />
                      <span
                        className={`text-[10px] sm:text-xs font-bold capitalize block ${
                          done ? "text-slate-950" : "text-slate-400"
                        }`}
                      >
                        {st}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Address & Payment Meta */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-1">
              <p className="font-extrabold text-slate-950 flex items-center gap-1.5 mb-1">
                <MapPin className="w-4 h-4" /> Dirección de Entrega
              </p>
              <p className="font-bold">{pedido.direccion_snapshot?.destinatario}</p>
              <p className="text-slate-600">
                {pedido.direccion_snapshot?.linea_direccion}
              </p>
              <p className="text-slate-600">
                {pedido.direccion_snapshot?.ciudad},{" "}
                {pedido.direccion_snapshot?.estado}
              </p>
              <p className="text-slate-500">
                Tel: {pedido.direccion_snapshot?.telefono}
              </p>
            </div>

            {pago && (
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                <p className="font-extrabold text-slate-950 flex items-center gap-1.5 mb-1">
                  <CreditCard className="w-4 h-4" /> Detalle del Pago
                </p>
                <p>
                  Método:{" "}
                  <strong className="uppercase">
                    {pago.metodo.replace("_", " ")}
                  </strong>{" "}
                  ({pago.banco})
                </p>
                <p>
                  Referencia / Autorización:{" "}
                  <strong className="font-mono">{pago.referencia}</strong>
                </p>
                {pago.banco && (
                  <p>
                    Banco / Entidad: <strong>{pago.banco}</strong>
                  </p>
                )}
                <p>
                  Monto liquidado:{" "}
                  <strong>
                    {pago.moneda_local === "VES"
                      ? `Bs. ${pago.monto_local.toLocaleString("es-VE", {
                          minimumFractionDigits: 2,
                        })}`
                      : `$${pago.monto_usd.toFixed(2)} ${pago.moneda_local}`}
                  </strong>
                  {pago.moneda_local === "VES" &&
                    pago.comprobante_json?.tasaBcv && (
                      <span className="text-slate-500 ml-1">
                        (Tasa BCV: {pago.comprobante_json.tasaBcv} Bs/$)
                      </span>
                    )}
                </p>
                <p>
                  Estado pago:{" "}
                  <span
                    className={`font-bold uppercase ${
                      pago.estado === "aprobado"
                        ? "text-emerald-700"
                        : pago.estado === "rechazado"
                          ? "text-rose-700"
                          : "text-amber-700"
                    }`}
                  >
                    {pago.estado}
                  </span>
                </p>
              </div>
            )}
          </div>

          {/* Items Table */}
          <div>
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-1.5">
              <PackageCheck className="w-4 h-4" /> Artículos Adquiridos
            </h2>
            <div className="border border-slate-200 rounded-2xl overflow-hidden">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 text-slate-600 text-left">
                  <tr>
                    <th className="p-3 font-bold">Prenda / SKU</th>
                    <th className="p-3 font-bold">Variante</th>
                    <th className="p-3 font-bold text-center">Cant.</th>
                    <th className="p-3 font-bold text-right">Unitario</th>
                    <th className="p-3 font-bold text-right">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map((item) => (
                    <tr key={item.id}>
                      <td className="p-3">
                        <p className="font-bold text-slate-950">
                          {item.nombre_producto}
                        </p>
                        <p className="font-mono text-[10px] text-slate-500">
                          {item.sku}
                        </p>
                      </td>
                      <td className="p-3 text-slate-700">
                        {item.talla} · {item.color}
                      </td>
                      <td className="p-3 text-center font-bold">
                        {item.cantidad}
                      </td>
                      <td className="p-3 text-right">
                        {formatPrice(item.precio_unitario_usd)}
                      </td>
                      <td className="p-3 text-right font-extrabold text-slate-950">
                        {formatPrice(item.subtotal_usd)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Totals */}
          <div className="flex justify-end">
            <div className="w-full max-w-xs space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span>{formatPrice(pedido.subtotal_usd)}</span>
              </div>
              {pedido.descuento_vip_usd > 0 && (
                <div className="flex justify-between text-emerald-700 font-bold">
                  <span>Descuento Club VIP (15%)</span>
                  <span>-{formatPrice(pedido.descuento_vip_usd)}</span>
                </div>
              )}
              {pedido.descuento_cupon_usd > 0 && (
                <div className="flex justify-between text-emerald-700 font-bold">
                  <span>Cupón ({pedido.cupon_codigo})</span>
                  <span>-{formatPrice(pedido.descuento_cupon_usd)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <span>Envío</span>
                <span>
                  {pedido.envio_usd === 0
                    ? "GRATIS"
                    : formatPrice(pedido.envio_usd)}
                </span>
              </div>
              <div className="flex justify-between text-base font-black text-slate-950 border-t border-slate-200 pt-2">
                <span>Total Pagado</span>
                <span>{formatPrice(pedido.total_usd)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
