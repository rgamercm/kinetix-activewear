"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  MapPin,
  Lock,
  ShoppingBag,
  Crown,
  Tag,
  ArrowRight,
  PlusCircle,
} from "lucide-react";
import { useStore } from "@/components/StoreContext";
import { PaymentMethodForm } from "@/components/PaymentMethodForm";
import type { PaymentInput } from "@/lib/payment-validation";

interface AddressItem {
  id: number;
  alias: string;
  destinatario: string;
  telefono: string;
  ciudad: string;
  estado: string;
  linea_direccion: string;
  codigo_postal: string;
  es_principal: boolean;
}

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    user,
    authLoading,
    cart,
    couponCode,
    setCouponCode,
    refreshCart,
    formatPrice,
    notify,
  } = useStore();

  const [addresses, setAddresses] = useState<AddressItem[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<number | "new">(
    "new"
  );
  const [newAddress, setNewAddress] = useState({
    alias: "Casa",
    destinatario: "",
    telefono: "",
    ciudad: "San Cristóbal",
    estado: "Táchira",
    lineaDireccion: "",
    codigoPostal: "5001",
  });
  const [couponInput, setCouponInput] = useState(
    searchParams.get("cupon") || couponCode || ""
  );
  const [pago, setPago] = useState<PaymentInput>({
    metodo: "tarjeta",
    numeroTarjeta: "",
    titular: "",
    expiracion: "",
    cvv: "",
    banco: "Banesco",
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const paramCoupon = searchParams.get("cupon");
    if (!paramCoupon) return;
    let active = true;
    fetch(`/api/carrito?cupon=${encodeURIComponent(paramCoupon)}`, {
      cache: "no-store",
    })
      .then((r) => (r.ok ? r.json() : null))
      .then(() => {
        if (active) {
          setCouponCode(paramCoupon);
          refreshCart(paramCoupon);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [searchParams, setCouponCode, refreshCart]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    fetch("/api/direcciones", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { direcciones: [] }))
      .then((data) => {
        if (!active) return;
        setNewAddress((prev) => ({
          ...prev,
          destinatario: prev.destinatario || user.nombre,
          telefono: prev.telefono || user.telefono || "",
        }));
        const list: AddressItem[] = data.direcciones ?? [];
        setAddresses(list);
        if (list.length > 0) {
          setSelectedAddressId(list[0].id);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user]);

  const handleCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = couponInput.trim().toUpperCase();
    setCouponCode(cleaned);
    await refreshCart(cleaned);
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      notify("Debes iniciar sesión para confirmar la compra.", "err");
      router.push("/auth");
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        cupon: couponCode || couponInput,
        direccionId: selectedAddressId === "new" ? null : selectedAddressId,
        nuevaDireccion: selectedAddressId === "new" ? newAddress : null,
        pago,
      };
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || "No se pudo completar el pago.", "err");
        return;
      }
      await refreshCart("");
      setCouponCode("");
      if (data.estado === "pendiente") {
        notify(
          `Pedido ${data.codigoOrden} registrado en revisión. Administración conciliará tu referencia.`
        );
      } else {
        notify(`¡Compra confirmada! Orden ${data.codigoOrden}`);
      }
      router.push(`/pedidos/${data.pedidoId}`);
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16 text-center text-sm text-slate-500">
        Cargando pasarela de pago...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center space-y-4">
        <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm space-y-4">
          <Lock className="w-10 h-10 text-slate-900 mx-auto" />
          <h1 className="text-2xl font-black text-slate-950">
            Inicia sesión para finalizar tu compra
          </h1>
          <p className="text-sm text-slate-600">
            Tu carrito actual se conservará automáticamente al ingresar o crear
            tu cuenta.
          </p>
          <Link
            href="/auth"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0B0F19] text-[#C3F53C] font-extrabold text-sm"
          >
            Ir a Iniciar Sesión / Registro
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  const items = cart?.items ?? [];
  const totals = cart?.totals;

  if (items.length === 0) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-3xl border border-slate-200 p-8 space-y-4">
          <ShoppingBag className="w-10 h-10 text-slate-400 mx-auto" />
          <h1 className="text-xl font-black text-slate-950">
            No tienes prendas en el carrito
          </h1>
          <Link
            href="/#catalogo"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0B0F19] text-[#C3F53C] text-sm font-bold"
          >
            Ir al catálogo
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-black text-slate-950">
          Checkout & Pasarela de Pagos
        </h1>
        <p className="text-sm text-slate-500">
          Verificación transaccional de stock SKU y generación de comprobante
          inmediato
        </p>
      </div>

      <form
        onSubmit={handleSubmitOrder}
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
      >
        {/* Left Column: Address & Payment */}
        <div className="lg:col-span-7 space-y-6">
          {/* Shipping Address */}
          <section className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
            <h2 className="text-base font-black text-slate-950 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-slate-900" />
              1. Dirección de Envío
            </h2>

            {addresses.length > 0 && (
              <div className="space-y-2.5">
                {addresses.map((dir) => (
                  <label
                    key={dir.id}
                    className={`flex items-start gap-3 p-3.5 rounded-2xl border cursor-pointer transition-all ${
                      selectedAddressId === dir.id
                        ? "border-[#0B0F19] bg-slate-50"
                        : "border-slate-200 hover:border-slate-400"
                    }`}
                  >
                    <input
                      type="radio"
                      name="address"
                      checked={selectedAddressId === dir.id}
                      onChange={() => setSelectedAddressId(dir.id)}
                      className="mt-1"
                    />
                    <div className="text-xs">
                      <p className="font-extrabold text-slate-950">
                        {dir.alias} — {dir.destinatario}
                      </p>
                      <p className="text-slate-600 mt-0.5">
                        {dir.linea_direccion}, {dir.ciudad}, {dir.estado}
                      </p>
                      <p className="text-slate-500 mt-0.5">Tel: {dir.telefono}</p>
                    </div>
                  </label>
                ))}

                <button
                  type="button"
                  onClick={() => setSelectedAddressId("new")}
                  className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-xl border cursor-pointer ${
                    selectedAddressId === "new"
                      ? "bg-[#0B0F19] text-[#C3F53C] border-[#0B0F19]"
                      : "border-slate-300 text-slate-700"
                  }`}
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  Usar una dirección nueva
                </button>
              </div>
            )}

            {selectedAddressId === "new" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div>
                  <label className="text-xs font-semibold text-slate-600 block mb-1">
                    Alias (Casa / Oficina)
                  </label>
                  <input
                    type="text"
                    value={newAddress.alias}
                    onChange={(e) =>
                      setNewAddress({ ...newAddress, alias: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600 block mb-1">
                    Nombre quien recibe
                  </label>
                  <input
                    type="text"
                    value={newAddress.destinatario}
                    onChange={(e) =>
                      setNewAddress({
                        ...newAddress,
                        destinatario: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600 block mb-1">
                    Teléfono
                  </label>
                  <input
                    type="text"
                    value={newAddress.telefono}
                    onChange={(e) =>
                      setNewAddress({ ...newAddress, telefono: e.target.value })
                    }
                    placeholder="+58 414-0000000"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600 block mb-1">
                    Ciudad / Estado
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={newAddress.ciudad}
                      onChange={(e) =>
                        setNewAddress({ ...newAddress, ciudad: e.target.value })
                      }
                      placeholder="Ciudad"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                      required
                    />
                    <input
                      type="text"
                      value={newAddress.estado}
                      onChange={(e) =>
                        setNewAddress({ ...newAddress, estado: e.target.value })
                      }
                      placeholder="Estado"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                      required
                    />
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-slate-600 block mb-1">
                    Dirección exacta
                  </label>
                  <input
                    type="text"
                    value={newAddress.lineaDireccion}
                    onChange={(e) =>
                      setNewAddress({
                        ...newAddress,
                        lineaDireccion: e.target.value,
                      })
                    }
                    placeholder="Av. / Calle / Edificio / Punto de referencia"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                    required
                  />
                </div>
              </div>
            )}
          </section>

          {/* Payment Method */}
          <section className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
            <h2 className="text-base font-black text-slate-950">
              2. Método de Pago
            </h2>
            <PaymentMethodForm
              value={pago}
              onChange={setPago}
              totalUsd={totals?.totalUsd ?? 0}
            />
          </section>
        </div>

        {/* Right Column: Order Summary */}
        <aside className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 p-6 space-y-5 sticky top-24 shadow-sm">
          <h2 className="text-base font-black text-slate-950">
            Resumen del Pedido ({cart?.totalUnidades} artículos)
          </h2>

          <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-3 text-xs border-b border-slate-100 pb-2.5"
              >
                <img
                  src={item.imagenUrl}
                  alt={item.productoNombre}
                  className="w-12 h-12 rounded-xl object-cover bg-slate-100"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-slate-900 truncate">
                    {item.productoNombre}
                  </p>
                  <p className="text-slate-500">
                    {item.talla} · {item.color} · x{item.cantidad}
                  </p>
                </div>
                <span className="font-extrabold text-slate-950">
                  {formatPrice(item.subtotalUsd)}
                </span>
              </div>
            ))}
          </div>

          <div className="flex gap-2">
            <div className="relative flex-1">
              <Tag className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                placeholder="Cupón de descuento"
                className="w-full pl-9 pr-3 py-2 text-xs font-semibold uppercase rounded-xl border border-slate-300"
              />
            </div>
            <button
              type="button"
              onClick={handleCoupon}
              className="px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold cursor-pointer"
            >
              Validar
            </button>
          </div>

          {totals && (
            <div className="space-y-2 text-xs border-t border-slate-200 pt-4">
              {totals.cuponMensaje && (
                <p
                  className={`font-semibold ${
                    totals.cuponValido ? "text-emerald-700" : "text-rose-600"
                  }`}
                >
                  {totals.cuponMensaje}
                </p>
              )}
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-bold text-slate-950">
                  {formatPrice(totals.subtotalUsd)}
                </span>
              </div>
              {totals.descuentoVipUsd > 0 && (
                <div className="flex justify-between text-emerald-700 font-bold">
                  <span className="inline-flex items-center gap-1">
                    <Crown className="w-3.5 h-3.5 text-amber-500" />
                    Club Kinetix VIP (-15%)
                  </span>
                  <span>-{formatPrice(totals.descuentoVipUsd)}</span>
                </div>
              )}
              {totals.descuentoCuponUsd > 0 && (
                <div className="flex justify-between text-emerald-700 font-bold">
                  <span>Descuento Cupón</span>
                  <span>-{formatPrice(totals.descuentoCuponUsd)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <span>Envío</span>
                <span className="font-bold text-slate-950">
                  {totals.envioUsd === 0
                    ? "GRATIS"
                    : formatPrice(totals.envioUsd)}
                </span>
              </div>
              <div className="flex justify-between text-base font-black text-slate-950 border-t border-slate-200 pt-3">
                <span>Total a Pagar</span>
                <span>{formatPrice(totals.totalUsd)}</span>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 px-4 rounded-xl bg-[#0B0F19] hover:bg-slate-800 disabled:bg-slate-400 text-[#C3F53C] font-extrabold text-sm inline-flex items-center justify-center gap-2 transition-colors shadow-lg cursor-pointer"
          >
            {submitting
              ? "Autorizando pago y reservando stock..."
              : `Pagar ${formatPrice(totals?.totalUsd ?? 0)}`}
            <ArrowRight className="w-4 h-4" />
          </button>
        </aside>
      </form>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-5xl mx-auto px-4 py-16 text-center text-sm text-slate-500">
          Cargando checkout...
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}
