"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  DollarSign,
  Package,
  Crown,
  AlertTriangle,
  Plus,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Clock,
} from "lucide-react";
import { useStore } from "@/components/StoreContext";
import type { ProductDTO } from "@/lib/domain";

interface AdminResumen {
  kpis: {
    ingresosTotalesUsd: number;
    totalPedidos: number;
    pedidosPendientes: number;
    vipsActivos: number;
    vipsPendientes?: number;
    pagosVerificando?: number;
    totalProductos: number;
    totalUsuarios: number;
  } | null;
  stockBajo: Array<{
    id: number;
    sku: string;
    talla: string;
    color: string;
    stock: number;
    producto_nombre: string;
    producto_slug: string;
  }>;
  ventasPorCategoria: Array<{
    categoria: string;
    unidades: number;
    ingresosUsd: number;
  }>;
}

interface AdminOrder {
  id: number;
  codigo_orden: string;
  cliente_nombre: string;
  cliente_email: string;
  total_usd: number;
  estado: string;
  metodo_pago: string | null;
  referencia_pago: string | null;
  banco_pago?: string | null;
  moneda_local?: string | null;
  monto_local?: number | null;
  ultimos_4?: string | null;
  estado_pago: string | null;
  comprobante_json?: {
    tasaBcv?: number;
    montoVes?: number;
    telefonoPago?: string;
    redCripto?: string;
    banco?: string;
  } | null;
  creado_en: string;
}

interface AdminVipSub {
  id: number;
  usuario_id: number;
  cliente_nombre: string;
  cliente_email: string;
  plan: string;
  precio_usd: number;
  estado: string;
  metodo_pago: string;
  referencia_pago: string;
  banco: string | null;
  moneda_local: string;
  monto_local: number | null;
  tasa_bcv: number | null;
  comprobante_json?: {
    telefonoPago?: string;
    redCripto?: string;
  } | null;
  fecha_inicio: string;
  fecha_fin: string;
}

export default function AdminPage() {
  const { user, authLoading, formatPrice, notify } = useStore();
  const [tab, setTab] = useState<"resumen" | "ordenes" | "productos">("resumen");
  const [resumen, setResumen] = useState<AdminResumen | null>(null);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [vipSubs, setVipSubs] = useState<AdminVipSub[]>([]);
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [categories, setCategories] = useState<Array<{ id: number; nombre: string }>>([]);
  const [loading, setLoading] = useState(false);

  // Create Product Form
  const [showNewForm, setShowNewForm] = useState(false);
  const [newProd, setNewProd] = useState({
    nombre: "",
    categoriaId: 1,
    precioUsd: "45.00",
    genero: "Unisex",
    descripcion: "",
    imagenUrl: "/products/aerodry-tee.jpg",
    sku: "",
    talla: "M",
    color: "Negro Obsidiana",
    colorHex: "#18181B",
    stock: "15",
  });

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [rRes, oRes, pRes, vRes] = await Promise.all([
        fetch("/api/admin/resumen", { cache: "no-store" }),
        fetch("/api/pedidos?scope=admin", { cache: "no-store" }),
        fetch("/api/productos?includeInactive=true", { cache: "no-store" }),
        fetch("/api/admin/suscripciones", { cache: "no-store" }),
      ]);
      if (rRes.ok) setResumen(await rRes.json());
      if (oRes.ok) {
        const od = await oRes.json();
        setOrders(od.pedidos ?? []);
      }
      if (pRes.ok) {
        const pd = await pRes.json();
        setProducts(pd.productos ?? []);
        setCategories(pd.categorias ?? []);
      }
      if (vRes.ok) {
        const vd = await vRes.json();
        setVipSubs(vd.suscripciones ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user?.rol !== "admin") return;
    let active = true;
    Promise.all([
      fetch("/api/admin/resumen", { cache: "no-store" }),
      fetch("/api/pedidos?scope=admin", { cache: "no-store" }),
      fetch("/api/productos?includeInactive=true", { cache: "no-store" }),
      fetch("/api/admin/suscripciones", { cache: "no-store" }),
    ])
      .then(async ([rRes, oRes, pRes, vRes]) => {
        if (!active) return;
        if (rRes.ok) setResumen(await rRes.json());
        if (oRes.ok) {
          const od = await oRes.json();
          setOrders(od.pedidos ?? []);
        }
        if (pRes.ok) {
          const pd = await pRes.json();
          setProducts(pd.productos ?? []);
          setCategories(pd.categorias ?? []);
        }
        if (vRes.ok) {
          const vd = await vRes.json();
          setVipSubs(vd.suscripciones ?? []);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user]);

  const handleUpdateOrder = async (
    orderId: number,
    estado: string,
    estadoPago?: string
  ) => {
    const res = await fetch(`/api/pedidos/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ estado, estadoPago }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      if (estadoPago === "rechazado" || estado === "cancelado") {
        notify(
          "Orden cancelada / pago rechazado. Stock reintegrado al inventario."
        );
      } else if (estadoPago === "aprobado") {
        notify("Pago conciliado y orden aprobada.");
      } else {
        notify("Orden actualizada en PostgreSQL.");
      }
      loadAll();
    } else {
      notify(data.error || "No se pudo actualizar la orden.", "err");
    }
  };

  const handleReviewVip = async (
    suscripcionId: number,
    accion: "aprobar" | "rechazar"
  ) => {
    const res = await fetch("/api/admin/suscripciones", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ suscripcionId, accion }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      notify(
        accion === "aprobar"
          ? "Membresía Club VIP aprobada y activada."
          : "Solicitud Club VIP rechazada."
      );
      loadAll();
    } else {
      notify(data.error || "No se pudo procesar la suscripción VIP.", "err");
    }
  };

  const handleUpdateVariantStock = async (
    slug: string,
    varianteId: number,
    stock: number
  ) => {
    const res = await fetch(`/api/productos/${slug}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ variantesStock: [{ id: varianteId, stock }] }),
    });
    if (res.ok) {
      notify("Stock actualizado.");
      loadAll();
    }
  };

  const handleToggleProductActive = async (slug: string, current: boolean) => {
    const res = await fetch(`/api/productos/${slug}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ activo: !current }),
    });
    if (res.ok) {
      notify(!current ? "Producto activado." : "Producto ocultado del catálogo.");
      loadAll();
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/productos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nombre: newProd.nombre,
        categoriaId: Number(newProd.categoriaId),
        precioUsd: Number(newProd.precioUsd),
        genero: newProd.genero,
        descripcion: newProd.descripcion,
        imagenUrl: newProd.imagenUrl,
        destacado: true,
        variantes: [
          {
            sku:
              newProd.sku.trim() ||
              `KX-${Date.now().toString(36).toUpperCase()}`,
            talla: newProd.talla,
            color: newProd.color,
            colorHex: newProd.colorHex,
            stock: Number(newProd.stock),
          },
        ],
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || "Error creando producto.", "err");
      return;
    }
    notify("Producto creado en PostgreSQL.");
    setShowNewForm(false);
    setNewProd((p) => ({ ...p, nombre: "", descripcion: "", sku: "" }));
    loadAll();
  };

  if (authLoading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-16 text-center text-sm text-slate-500">
        Verificando permisos...
      </div>
    );
  }

  if (!user || user.rol !== "admin") {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-3xl border border-slate-200 p-8 space-y-4">
          <ShieldCheck className="w-12 h-12 text-slate-900 mx-auto" />
          <h1 className="text-2xl font-black text-slate-950">
            Área Exclusiva de Administración
          </h1>
          <p className="text-sm text-slate-600">
            Inicia sesión con la cuenta de administrador (
            <span className="font-mono font-bold">admin@kinetix.fit</span> /{" "}
            <span className="font-mono font-bold">AdminKinetix2026!</span>) para
            gestionar productos, stock y pedidos.
          </p>
          <Link
            href="/auth"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0B0F19] text-[#C3F53C] font-extrabold text-sm"
          >
            Ir a Iniciar Sesión
          </Link>
        </div>
      </div>
    );
  }

  const kpis = resumen?.kpis;
  const pendingOrderPayments = orders.filter(
    (o) => o.estado_pago === "verificando" && o.estado !== "cancelado"
  );
  const pendingVipSubs = vipSubs.filter((v) => v.estado === "pendiente");
  const pendingReviewCount =
    pendingOrderPayments.length + pendingVipSubs.length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">
            Panel de Gestión Operativa
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-950">
            Administración Kinetix Activewear
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadAll}
            className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer hover:border-slate-900"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            Actualizar
          </button>
          <div className="inline-flex p-1 rounded-xl bg-slate-200/70">
            {(
              [
                { id: "resumen", label: "Resumen" },
                {
                  id: "ordenes",
                  label:
                    pendingReviewCount > 0
                      ? `Órdenes y Pagos (${pendingReviewCount})`
                      : "Órdenes",
                },
                { id: "productos", label: "Productos" },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer ${
                  tab === t.id
                    ? "bg-[#0B0F19] text-[#C3F53C]"
                    : "text-slate-700 hover:text-slate-950"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      {kpis && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Ingresos Totales</span>
              <DollarSign className="w-4 h-4 text-emerald-600" />
            </div>
            <p className="text-2xl font-black text-slate-950 mt-2">
              {formatPrice(kpis.ingresosTotalesUsd)}
            </p>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-200">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Pedidos Totales</span>
              <Package className="w-4 h-4 text-slate-900" />
            </div>
            <p className="text-2xl font-black text-slate-950 mt-2">
              {kpis.totalPedidos}{" "}
              <span className="text-xs font-semibold text-amber-600">
                ({kpis.pedidosPendientes} activos)
              </span>
            </p>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-200">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Miembros Club VIP</span>
              <Crown className="w-4 h-4 text-amber-500" />
            </div>
            <p className="text-2xl font-black text-slate-950 mt-2">
              {kpis.vipsActivos}{" "}
              {(kpis.vipsPendientes ?? 0) > 0 && (
                <span className="text-xs font-semibold text-amber-600">
                  ({kpis.vipsPendientes} por revisar)
                </span>
              )}
            </p>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-200">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Productos / Usuarios</span>
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
            </div>
            <p className="text-2xl font-black text-slate-950 mt-2">
              {kpis.totalProductos} / {kpis.totalUsuarios}
            </p>
          </div>
        </div>
      )}

      {/* TAB: RESUMEN */}
      {tab === "resumen" && resumen && (
        <div className="space-y-6">
          {pendingReviewCount > 0 && (
            <div className="p-5 rounded-3xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div className="text-xs space-y-1">
                  <p className="font-black text-amber-950 text-sm">
                    Tienes {pendingReviewCount} operación(es) en espera de conciliación bancaria
                  </p>
                  <p className="text-amber-900">
                    {pendingOrderPayments.length} pedido(s) y {pendingVipSubs.length} solicitud(es)
                    Club VIP reportados por Pago Móvil / Transferencia / USDT requieren aprobación o
                    rechazo administrativo.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setTab("ordenes")}
                className="px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-extrabold shrink-0 cursor-pointer"
              >
                Abrir Bandeja de Conciliación →
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
            <h2 className="text-base font-black text-slate-950">
              Ventas por Categoría
            </h2>
            <div className="space-y-3">
              {resumen.ventasPorCategoria.map((c) => {
                const maxRev = Math.max(
                  1,
                  ...resumen.ventasPorCategoria.map((x) => x.ingresosUsd)
                );
                const pct = Math.round((c.ingresosUsd / maxRev) * 100);
                return (
                  <div key={c.categoria} className="space-y-1">
                    <div className="flex justify-between text-xs font-bold">
                      <span>{c.categoria}</span>
                      <span>
                        {c.unidades} u. · {formatPrice(c.ingresosUsd)}
                      </span>
                    </div>
                    <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#0B0F19]"
                        style={{ width: `${Math.max(4, pct)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-6 bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
            <h2 className="text-base font-black text-slate-950 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              Alertas de Stock Bajo (≤ 10 u.)
            </h2>
            <div className="space-y-2 max-h-72 overflow-y-auto">
              {resumen.stockBajo.length === 0 ? (
                <p className="text-xs text-slate-500">
                  Todo el inventario está en niveles óptimos.
                </p>
              ) : (
                resumen.stockBajo.map((s) => (
                  <div
                    key={s.id}
                    className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 flex items-center justify-between text-xs"
                  >
                    <div>
                      <p className="font-bold text-slate-950">
                        {s.producto_nombre}
                      </p>
                      <p className="font-mono text-[11px] text-slate-600">
                        {s.sku} · {s.talla} · {s.color}
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-amber-200 text-amber-950 font-black">
                      {s.stock} u.
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
        </div>
      )}

      {/* TAB: ORDENES */}
      {tab === "ordenes" && (
        <div className="space-y-6">
          {/* Bandeja de Conciliación */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-black text-slate-950 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-amber-600" />
                  Bandeja de Conciliación (Pago Móvil · Transferencia · USDT)
                </h2>
                <p className="text-xs text-slate-500">
                  Verifica referencia y monto exacto antes de aprobar. Rechazar una orden anula el
                  pedido y reintegra el stock automáticamente en PostgreSQL.
                </p>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-xs font-extrabold ${
                  pendingReviewCount > 0
                    ? "bg-amber-100 text-amber-900"
                    : "bg-emerald-100 text-emerald-800"
                }`}
              >
                {pendingReviewCount > 0
                  ? `${pendingReviewCount} por verificar`
                  : "Al día (0 pendientes)"}
              </span>
            </div>

            {pendingReviewCount > 0 && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {pendingOrderPayments.map((o) => (
                  <div
                    key={`pay-${o.id}`}
                    className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-3 text-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="px-2 py-0.5 rounded bg-slate-900 text-[#C3F53C] font-mono text-[10px] font-bold">
                          PEDIDO · {o.codigo_orden}
                        </span>
                        <p className="font-bold text-slate-950 mt-1">
                          {o.cliente_nombre}{" "}
                          <span className="font-normal text-slate-500">
                            ({o.cliente_email})
                          </span>
                        </p>
                      </div>
                      <p className="text-sm font-black text-slate-950">
                        {formatPrice(o.total_usd)}
                      </p>
                    </div>
                    <div className="grid grid-cols-2 gap-2 bg-white p-3 rounded-xl border border-amber-100 text-[11px]">
                      <p>
                        Método:{" "}
                        <strong className="uppercase">{o.metodo_pago}</strong>
                      </p>
                      <p>
                        Ref.:{" "}
                        <strong className="font-mono">{o.referencia_pago}</strong>
                      </p>
                      {o.banco_pago && (
                        <p>
                          Banco: <strong>{o.banco_pago}</strong>
                        </p>
                      )}
                      {o.comprobante_json?.telefonoPago && (
                        <p>
                          Teléf.: <strong>{o.comprobante_json.telefonoPago}</strong>
                        </p>
                      )}
                      {o.moneda_local === "VES" && o.monto_local && (
                        <p className="col-span-2 text-emerald-700 font-bold">
                          Monto reportado: Bs.{" "}
                          {Number(o.monto_local).toLocaleString("es-VE", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                          {o.comprobante_json?.tasaBcv
                            ? ` (Tasa BCV: ${o.comprobante_json.tasaBcv} Bs/$)`
                            : ""}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          handleUpdateOrder(
                            o.id,
                            o.estado === "pendiente" ? "pagado" : o.estado,
                            "aprobado"
                          )
                        }
                        className="flex-1 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Aprobar Pago
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleUpdateOrder(o.id, "cancelado", "rechazado")
                        }
                        className="flex-1 px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        Rechazar + Devolver Stock
                      </button>
                    </div>
                  </div>
                ))}

                {pendingVipSubs.map((v) => (
                  <div
                    key={`vip-${v.id}`}
                    className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-200 space-y-3 text-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="px-2 py-0.5 rounded bg-indigo-900 text-[#C3F53C] font-mono text-[10px] font-bold">
                          CLUB VIP · PLAN {v.plan.toUpperCase()}
                        </span>
                        <p className="font-bold text-slate-950 mt-1">
                          {v.cliente_nombre}{" "}
                          <span className="font-normal text-slate-500">
                            ({v.cliente_email})
                          </span>
                        </p>
                      </div>
                      <p className="text-sm font-black text-slate-950">
                        {formatPrice(v.precio_usd)}
                      </p>
                    </div>
                    <div className="grid grid-cols-2 gap-2 bg-white p-3 rounded-xl border border-indigo-100 text-[11px]">
                      <p>
                        Método:{" "}
                        <strong className="uppercase">{v.metodo_pago}</strong>
                      </p>
                      <p>
                        Ref.:{" "}
                        <strong className="font-mono">{v.referencia_pago}</strong>
                      </p>
                      {v.banco && (
                        <p>
                          Banco: <strong>{v.banco}</strong>
                        </p>
                      )}
                      {v.comprobante_json?.telefonoPago && (
                        <p>
                          Teléf.: <strong>{v.comprobante_json.telefonoPago}</strong>
                        </p>
                      )}
                      {v.moneda_local === "VES" && v.monto_local && (
                        <p className="col-span-2 text-emerald-700 font-bold">
                          Monto reportado: Bs.{" "}
                          {Number(v.monto_local).toLocaleString("es-VE", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                          {v.tasa_bcv ? ` (Tasa BCV: ${v.tasa_bcv} Bs/$)` : ""}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleReviewVip(v.id, "aprobar")}
                        className="flex-1 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Aprobar Membresía VIP
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReviewVip(v.id, "rechazar")}
                        className="flex-1 px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        Rechazar Solicitud
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-slate-50 text-slate-600 text-left">
                <tr>
                  <th className="p-3.5 font-bold">Orden</th>
                  <th className="p-3.5 font-bold">Cliente</th>
                  <th className="p-3.5 font-bold">Pago</th>
                  <th className="p-3.5 font-bold">Total</th>
                  <th className="p-3.5 font-bold">Estado Pedido</th>
                  <th className="p-3.5 font-bold">Estado Pago</th>
                  <th className="p-3.5 font-bold text-right">Recibo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td className="p-3.5 font-mono font-bold text-slate-950">
                      {o.codigo_orden}
                    </td>
                    <td className="p-3.5">
                      <p className="font-bold text-slate-900">
                        {o.cliente_nombre}
                      </p>
                      <p className="text-slate-500">{o.cliente_email}</p>
                    </td>
                    <td className="p-3.5">
                      <p className="uppercase font-bold">
                        {o.metodo_pago ?? "-"}
                        {o.banco_pago ? ` · ${o.banco_pago}` : ""}
                      </p>
                      <p className="font-mono text-[10px] text-slate-500">
                        {o.referencia_pago ?? ""}
                        {o.moneda_local === "VES" && o.monto_local
                          ? ` · Bs. ${Number(o.monto_local).toLocaleString("es-VE", {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}`
                          : ""}
                      </p>
                    </td>
                    <td className="p-3.5 font-extrabold text-slate-950">
                      {formatPrice(o.total_usd)}
                    </td>
                    <td className="p-3.5">
                      <select
                        value={o.estado}
                        onChange={(e) =>
                          handleUpdateOrder(
                            o.id,
                            e.target.value,
                            o.estado_pago ?? undefined
                          )
                        }
                        className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-bold"
                      >
                        {[
                          "pendiente",
                          "pagado",
                          "preparando",
                          "enviado",
                          "entregado",
                          "cancelado",
                        ].map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="p-3.5">
                      <select
                        value={o.estado_pago ?? "aprobado"}
                        onChange={(e) =>
                          handleUpdateOrder(o.id, o.estado, e.target.value)
                        }
                        className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-bold"
                      >
                        <option value="aprobado">aprobado</option>
                        <option value="verificando">verificando</option>
                        <option value="rechazado">rechazado</option>
                      </select>
                    </td>
                    <td className="p-3.5 text-right">
                      <Link
                        href={`/pedidos/${o.id}`}
                        className="font-bold text-slate-900 underline"
                      >
                        Ver
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Historial de Suscripciones Club VIP */}
        <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-sm font-black text-slate-950 flex items-center gap-2">
              <Crown className="w-4 h-4 text-amber-500" />
              Historial y Auditoría de Suscripciones Club VIP
            </h3>
            <span className="text-xs text-slate-500">
              {vipSubs.length} registro(s)
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-slate-50 text-slate-600 text-left">
                <tr>
                  <th className="p-3.5 font-bold">Atleta</th>
                  <th className="p-3.5 font-bold">Plan / Monto</th>
                  <th className="p-3.5 font-bold">Método / Ref.</th>
                  <th className="p-3.5 font-bold">Estado</th>
                  <th className="p-3.5 font-bold">Vigencia</th>
                  <th className="p-3.5 font-bold text-right">Conciliación</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {vipSubs.map((v) => (
                  <tr key={v.id}>
                    <td className="p-3.5">
                      <p className="font-bold text-slate-900">{v.cliente_nombre}</p>
                      <p className="text-slate-500">{v.cliente_email}</p>
                    </td>
                    <td className="p-3.5">
                      <p className="font-bold uppercase">{v.plan}</p>
                      <p className="text-slate-600">
                        {formatPrice(v.precio_usd)}
                        {v.moneda_local === "VES" && v.monto_local
                          ? ` (Bs. ${Number(v.monto_local).toLocaleString("es-VE", {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })})`
                          : ""}
                      </p>
                    </td>
                    <td className="p-3.5">
                      <p className="uppercase font-bold">
                        {v.metodo_pago}
                        {v.banco ? ` · ${v.banco}` : ""}
                      </p>
                      <p className="font-mono text-[10px] text-slate-500">
                        {v.referencia_pago}
                      </p>
                    </td>
                    <td className="p-3.5">
                      <span
                        className={`px-2 py-0.5 rounded-full font-bold uppercase text-[10px] ${
                          v.estado === "activa"
                            ? "bg-emerald-100 text-emerald-800"
                            : v.estado === "pendiente"
                              ? "bg-amber-100 text-amber-900"
                              : "bg-rose-100 text-rose-800"
                        }`}
                      >
                        {v.estado}
                      </span>
                    </td>
                    <td className="p-3.5 text-slate-600">
                      {new Date(v.fecha_fin).toLocaleDateString("es-VE")}
                    </td>
                    <td className="p-3.5 text-right">
                      {v.estado === "pendiente" ? (
                        <div className="inline-flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleReviewVip(v.id, "aprobar")}
                            className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold cursor-pointer"
                          >
                            Aprobar
                          </button>
                          <button
                            type="button"
                            onClick={() => handleReviewVip(v.id, "rechazar")}
                            className="px-2.5 py-1 rounded-lg bg-rose-600 text-white font-bold cursor-pointer"
                          >
                            Rechazar
                          </button>
                        </div>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        </div>
      )}

      {/* TAB: PRODUCTOS */}
      {tab === "productos" && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setShowNewForm(!showNewForm)}
              className="px-4 py-2.5 rounded-xl bg-[#0B0F19] text-[#C3F53C] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Nuevo Producto + SKU
            </button>
          </div>

          {showNewForm && (
            <form
              onSubmit={handleCreateProduct}
              className="bg-white rounded-3xl border border-slate-200 p-6 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs"
            >
              <div className="sm:col-span-2">
                <label className="font-bold text-slate-700 block mb-1">
                  Nombre del Producto
                </label>
                <input
                  type="text"
                  value={newProd.nombre}
                  onChange={(e) =>
                    setNewProd({ ...newProd, nombre: e.target.value })
                  }
                  placeholder="Ej. Jogger Técnico Endurance"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  required
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Categoría
                </label>
                <select
                  value={newProd.categoriaId}
                  onChange={(e) =>
                    setNewProd({
                      ...newProd,
                      categoriaId: Number(e.target.value),
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nombre}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Precio USD
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={newProd.precioUsd}
                  onChange={(e) =>
                    setNewProd({ ...newProd, precioUsd: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  required
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Género
                </label>
                <select
                  value={newProd.genero}
                  onChange={(e) =>
                    setNewProd({ ...newProd, genero: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                >
                  <option value="Unisex">Unisex</option>
                  <option value="Mujer">Mujer</option>
                  <option value="Hombre">Hombre</option>
                </select>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Imagen Estudio
                </label>
                <select
                  value={newProd.imagenUrl}
                  onChange={(e) =>
                    setNewProd({ ...newProd, imagenUrl: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                >
                  <option value="/products/aerodry-tee.jpg">Camiseta AeroDry</option>
                  <option value="/products/pulse-legging.svg">Legging Pulse</option>
                  <option value="/products/velocity-shorts.jpg">Short Velocity</option>
                  <option value="/products/apex-hoodie.jpg">Hoodie Apex</option>
                  <option value="/products/impact-top.svg">Top Impact</option>
                  <option value="/products/stride-windbreaker.svg">Chaqueta Stride</option>
                  <option value="/products/duffel-bottle.svg">Bolso + Termo</option>
                </select>
              </div>
              <div className="sm:col-span-3">
                <label className="font-bold text-slate-700 block mb-1">
                  Descripción
                </label>
                <textarea
                  rows={2}
                  value={newProd.descripcion}
                  onChange={(e) =>
                    setNewProd({ ...newProd, descripcion: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  required
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  SKU Inicial
                </label>
                <input
                  type="text"
                  value={newProd.sku}
                  onChange={(e) =>
                    setNewProd({ ...newProd, sku: e.target.value })
                  }
                  placeholder="KX-JOG-NEG-M"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Talla / Color
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={newProd.talla}
                    onChange={(e) =>
                      setNewProd({ ...newProd, talla: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                    required
                  />
                  <input
                    type="text"
                    value={newProd.color}
                    onChange={(e) =>
                      setNewProd({ ...newProd, color: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Stock Inicial
                </label>
                <input
                  type="number"
                  value={newProd.stock}
                  onChange={(e) =>
                    setNewProd({ ...newProd, stock: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  required
                />
              </div>
              <div className="sm:col-span-3 flex justify-end">
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#0B0F19] text-[#C3F53C] font-extrabold cursor-pointer"
                >
                  Guardar Producto en PostgreSQL
                </button>
              </div>
            </form>
          )}

          <div className="space-y-4">
            {products.map((p) => (
              <div
                key={p.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={p.imagenUrl}
                      alt={p.nombre}
                      className="w-12 h-12 rounded-xl object-cover bg-slate-100"
                    />
                    <div>
                      <h3 className="font-black text-slate-950 text-sm">
                        {p.nombre}{" "}
                        {!p.activo && (
                          <span className="ml-2 px-2 py-0.5 rounded bg-rose-100 text-rose-700 text-[10px]">
                            Oculto
                          </span>
                        )}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {p.categoriaNombre} · {formatPrice(p.precioUsd)} ·{" "}
                        {p.genero}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleToggleProductActive(p.slug, p.activo)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                      p.activo
                        ? "bg-slate-100 text-slate-700 hover:bg-rose-50 hover:text-rose-700"
                        : "bg-emerald-100 text-emerald-800"
                    }`}
                  >
                    {p.activo ? "Desactivar" : "Activar"}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-2 pt-2 border-t border-slate-100">
                  {p.variantes.map((v) => (
                    <div
                      key={v.id}
                      className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-mono text-[10px] text-slate-500 truncate">
                          {v.sku}
                        </p>
                        <p className="font-bold text-slate-900">
                          {v.talla} · {v.color}
                        </p>
                      </div>
                      <input
                        type="number"
                        defaultValue={v.stock}
                        min={0}
                        onBlur={(e) => {
                          const nextVal = Number(e.target.value);
                          if (nextVal !== v.stock) {
                            handleUpdateVariantStock(p.slug, v.id, nextVal);
                          }
                        }}
                        className="w-16 px-2 py-1 rounded-lg border border-slate-300 bg-white text-center font-extrabold"
                        aria-label={`Stock de ${v.sku}`}
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
