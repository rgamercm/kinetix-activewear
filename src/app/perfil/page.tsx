"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  User,
  Crown,
  MapPin,
  Package,
  Trash2,
  Plus,
  ArrowRight,
  Lock,
} from "lucide-react";
import { useStore } from "@/components/StoreContext";

interface AddressItem {
  id: number;
  alias: string;
  destinatario: string;
  telefono: string;
  ciudad: string;
  estado: string;
  linea_direccion: string;
  es_principal: boolean;
}

interface OrderRow {
  id: number;
  codigo_orden: string;
  total_usd: number;
  estado: string;
  creado_en: string;
  metodo_pago: string | null;
  total_items: number;
}

export default function PerfilPage() {
  const { user, authLoading, formatPrice, notify } = useStore();
  const [addresses, setAddresses] = useState<AddressItem[]>([]);
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [form, setForm] = useState({
    alias: "Oficina",
    destinatario: "",
    telefono: "",
    ciudad: "San Cristóbal",
    estado: "Táchira",
    lineaDireccion: "",
    esPrincipal: false,
  });

  useEffect(() => {
    if (!user) return;
    let active = true;
    Promise.all([
      fetch("/api/direcciones", { cache: "no-store" }).then((r) => r.json()),
      fetch("/api/pedidos", { cache: "no-store" }).then((r) => r.json()),
    ])
      .then(([dRes, oRes]) => {
        if (!active) return;
        setForm((prev) => ({
          ...prev,
          destinatario: prev.destinatario || user.nombre,
          telefono: prev.telefono || user.telefono || "",
        }));
        setAddresses(dRes.direcciones ?? []);
        setOrders(oRes.pedidos ?? []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user]);

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/direcciones", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || "Error guardando dirección.", "err");
      return;
    }
    setAddresses((prev) => [data.direccion, ...prev]);
    setShowAddrForm(false);
    setForm((prev) => ({ ...prev, lineaDireccion: "" }));
    notify("Dirección guardada.");
  };

  const handleDeleteAddress = async (id: number) => {
    const res = await fetch(`/api/direcciones?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setAddresses((prev) => prev.filter((a) => a.id !== id));
      notify("Dirección eliminada.");
    }
  };

  if (authLoading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16 text-center text-sm text-slate-500">
        Cargando perfil...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-3xl border border-slate-200 p-8 space-y-4">
          <Lock className="w-10 h-10 text-slate-900 mx-auto" />
          <h1 className="text-2xl font-black text-slate-950">
            Inicia sesión para ver tu perfil
          </h1>
          <p className="text-sm text-slate-600">
            Consulta tus órdenes, comprobantes de pago, direcciones y membresía
            Club Kinetix VIP.
          </p>
          <Link
            href="/auth"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0B0F19] text-[#C3F53C] font-extrabold text-sm"
          >
            Ingresar / Registrarse
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* User & VIP Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-6 flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#0B0F19] text-[#C3F53C] flex items-center justify-center shrink-0">
            <User className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black text-slate-950">
                {user.nombre}
              </h1>
              <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-bold uppercase">
                {user.rol}
              </span>
            </div>
            <p className="text-sm text-slate-600">{user.email}</p>
            {user.telefono && (
              <p className="text-xs text-slate-500 mt-0.5">{user.telefono}</p>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-3xl bg-[#0B0F19] text-white p-6 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#C3F53C] flex items-center gap-1.5">
              <Crown className="w-4 h-4" /> Club Kinetix VIP
            </p>
            {user.vip ? (
              <>
                <p className="text-lg font-black mt-1">
                  Membresía {user.vip.plan} Activa
                </p>
                <p className="text-xs text-slate-400">
                  15% OFF + envío gratis hasta{" "}
                  {new Date(user.vip.fecha_fin).toLocaleDateString("es-VE")}
                </p>
              </>
            ) : user.pendingVip ? (
              <>
                <p className="text-lg font-black mt-1 text-amber-300">
                  Membresía {user.pendingVip.plan} en Revisión
                </p>
                <p className="text-xs text-slate-300">
                  Pago ({user.pendingVip.metodo_pago}) · Ref. {user.pendingVip.referencia_pago} esperando validación Admin.
                </p>
              </>
            ) : (
              <>
                <p className="text-lg font-black mt-1">Sin suscripción activa</p>
                <p className="text-xs text-slate-400">
                  Actívala y ahorra 15% en toda la tienda
                </p>
              </>
            )}
          </div>
          <Link
            href="/vip"
            className="px-4 py-2.5 rounded-xl bg-[#C3F53C] text-[#0B0F19] text-xs font-extrabold shrink-0"
          >
            {user.vip ? "Gestionar" : "Unirme"}
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Orders History */}
        <section className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-black text-slate-950 flex items-center gap-2">
              <Package className="w-5 h-5" />
              Mis Pedidos ({orders.length})
            </h2>
          </div>

          {orders.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">
              Aún no has realizado pedidos.
            </p>
          ) : (
            <div className="space-y-3">
              {orders.map((o) => (
                <Link
                  key={o.id}
                  href={`/pedidos/${o.id}`}
                  className="block p-4 rounded-2xl border border-slate-200 hover:border-slate-900 transition-all"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-mono font-extrabold text-sm text-slate-950">
                        {o.codigo_orden}
                      </p>
                      <p className="text-xs text-slate-500">
                        {new Date(o.creado_en).toLocaleDateString("es-VE")} ·{" "}
                        {o.total_items} artículo(s) · Pago:{" "}
                        <span className="uppercase font-semibold">
                          {o.metodo_pago ?? "N/A"}
                        </span>
                      </p>
                    </div>
                    <div className="text-right">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold uppercase ${
                          o.estado === "cancelado"
                            ? "bg-rose-100 text-rose-800"
                            : o.estado === "pendiente"
                              ? "bg-amber-100 text-amber-900"
                              : "bg-slate-900 text-[#C3F53C]"
                        }`}
                      >
                        {o.estado}
                      </span>
                      <p className="font-black text-sm text-slate-950 mt-1">
                        {formatPrice(o.total_usd)}
                      </p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Addresses */}
        <section className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-black text-slate-950 flex items-center gap-2">
              <MapPin className="w-5 h-5" />
              Mis Direcciones
            </h2>
            <button
              type="button"
              onClick={() => setShowAddrForm(!showAddrForm)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-950 text-[#C3F53C] text-xs font-bold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Nueva
            </button>
          </div>

          {showAddrForm && (
            <form
              onSubmit={handleAddAddress}
              className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5 text-xs"
            >
              <input
                type="text"
                placeholder="Alias (Casa, Gym, Oficina)"
                value={form.alias}
                onChange={(e) => setForm({ ...form, alias: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                required
              />
              <input
                type="text"
                placeholder="Destinatario"
                value={form.destinatario}
                onChange={(e) =>
                  setForm({ ...form, destinatario: e.target.value })
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                required
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="Teléfono"
                  value={form.telefono}
                  onChange={(e) =>
                    setForm({ ...form, telefono: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                  required
                />
                <input
                  type="text"
                  placeholder="Ciudad"
                  value={form.ciudad}
                  onChange={(e) => setForm({ ...form, ciudad: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                  required
                />
              </div>
              <input
                type="text"
                placeholder="Estado"
                value={form.estado}
                onChange={(e) => setForm({ ...form, estado: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                required
              />
              <input
                type="text"
                placeholder="Dirección exacta"
                value={form.lineaDireccion}
                onChange={(e) =>
                  setForm({ ...form, lineaDireccion: e.target.value })
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                required
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#0B0F19] text-[#C3F53C] font-bold cursor-pointer"
              >
                Guardar Dirección
              </button>
            </form>
          )}

          <div className="space-y-3">
            {addresses.map((a) => (
              <div
                key={a.id}
                className="p-3.5 rounded-2xl border border-slate-200 flex items-start justify-between gap-2 text-xs"
              >
                <div>
                  <p className="font-extrabold text-slate-950">
                    {a.alias}{" "}
                    {a.es_principal && (
                      <span className="ml-1 px-1.5 py-0.5 rounded bg-lime-100 text-lime-900 text-[10px]">
                        Principal
                      </span>
                    )}
                  </p>
                  <p className="text-slate-600 mt-0.5">
                    {a.destinatario} · {a.telefono}
                  </p>
                  <p className="text-slate-500">
                    {a.linea_direccion}, {a.ciudad}, {a.estado}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteAddress(a.id)}
                  className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                  aria-label="Eliminar dirección"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
