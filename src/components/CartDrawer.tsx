"use client";

import React, { useState } from "react";
import Link from "next/link";
import { X, Trash2, Plus, Minus, ShoppingBag, Tag, Crown, ArrowRight } from "lucide-react";
import { useStore } from "./StoreContext";

export function CartDrawer() {
  const {
    cart,
    cartOpen,
    setCartOpen,
    updateCartItem,
    removeCartItem,
    couponCode,
    setCouponCode,
    refreshCart,
    formatPrice,
    notify,
  } = useStore();
  const [couponInput, setCouponInput] = useState(couponCode);

  if (!cartOpen) return null;

  const items = cart?.items ?? [];
  const totals = cart?.totals;

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = couponInput.trim().toUpperCase();
    setCouponCode(cleaned);
    await refreshCart(cleaned);
    if (!cleaned) {
      notify("Cupón removido.");
    }
  };

  return (
    <div className="no-print fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
        onClick={() => setCartOpen(false)}
      />

      <aside className="relative z-10 w-full max-w-md bg-white h-full shadow-2xl flex flex-col animate-slide-in-right">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-[#0B0F19] text-white">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#C3F53C]" />
            <div>
              <h2 className="font-bold text-base">Tu Carrito Kinetix</h2>
              <p className="text-xs text-slate-400">
                {cart?.totalUnidades ?? 0} artículo(s) seleccionados
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* VIP Status Strip */}
        {cart?.isVipActive ? (
          <div className="px-5 py-2.5 bg-lime-50 border-b border-lime-200 flex items-center gap-2 text-xs text-slate-900">
            <Crown className="w-4 h-4 text-amber-500 shrink-0" />
            <span>
              <strong>Club Kinetix VIP activo:</strong> 15% de descuento y envío
              gratis aplicados automáticamente.
            </span>
          </div>
        ) : (
          <div className="px-5 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2 text-xs text-slate-600">
            <span>Ahorra 15% en todo + envío gratis con Club VIP</span>
            <Link
              href="/vip"
              onClick={() => setCartOpen(false)}
              className="font-bold text-slate-950 underline hover:text-lime-700 shrink-0"
            >
              Ver Club VIP
            </Link>
          </div>
        )}

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mb-4">
                <ShoppingBag className="w-8 h-8 text-slate-400" />
              </div>
              <p className="font-bold text-slate-900">Tu carrito está vacío</p>
              <p className="text-sm text-slate-500 mt-1 max-w-xs">
                Explora nuestras prendas técnicas Dry-Fit, leggings compresivos y
                accesorios de entrenamiento.
              </p>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                className="mt-5 px-5 py-2.5 rounded-xl bg-[#0B0F19] text-[#C3F53C] text-sm font-bold cursor-pointer"
              >
                Explorar catálogo
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="flex gap-3.5 p-3 rounded-2xl border border-slate-200 bg-white"
              >
                <img
                  src={item.imagenUrl}
                  alt={item.productoNombre}
                  className="w-20 h-20 rounded-xl object-cover bg-slate-100 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      href={`/producto/${item.productoSlug}`}
                      onClick={() => setCartOpen(false)}
                      className="font-bold text-sm text-slate-900 hover:underline line-clamp-1"
                    >
                      {item.productoNombre}
                    </Link>
                    <button
                      type="button"
                      onClick={() => removeCartItem(item.id)}
                      className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                      aria-label="Eliminar ítem"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex items-center gap-2 mt-1 text-xs text-slate-500">
                    <span
                      className="inline-block w-3 h-3 rounded-full border border-slate-300"
                      style={{ backgroundColor: item.colorHex }}
                    />
                    <span>
                      {item.color} · Talla <strong>{item.talla}</strong>
                    </span>
                  </div>
                  <div className="flex items-center justify-between mt-3">
                    <div className="inline-flex items-center border border-slate-200 rounded-lg bg-slate-50">
                      <button
                        type="button"
                        onClick={() => updateCartItem(item.id, item.cantidad - 1)}
                        className="p-1.5 text-slate-700 hover:text-slate-950 cursor-pointer"
                        aria-label="Disminuir cantidad"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-2.5 text-xs font-bold text-slate-900">
                        {item.cantidad}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartItem(item.id, item.cantidad + 1)}
                        disabled={item.cantidad >= item.stockDisponible}
                        className="p-1.5 text-slate-700 hover:text-slate-950 disabled:opacity-40 cursor-pointer"
                        aria-label="Aumentar cantidad"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <span className="font-extrabold text-sm text-slate-950">
                      {formatPrice(item.subtotalUsd)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Summary & Checkout */}
        {items.length > 0 && totals && (
          <div className="border-t border-slate-200 bg-slate-50 px-5 py-4 space-y-3">
            <form onSubmit={handleApplyCoupon} className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Cupón (ej. KINETIX10)"
                  className="w-full pl-9 pr-3 py-2 text-xs font-semibold uppercase rounded-xl border border-slate-300 bg-white focus:outline-none focus:border-slate-900"
                />
              </div>
              <button
                type="submit"
                className="px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 cursor-pointer"
              >
                Aplicar
              </button>
            </form>

            {totals.cuponMensaje && (
              <p
                className={`text-xs font-medium ${
                  totals.cuponValido ? "text-emerald-700" : "text-rose-600"
                }`}
              >
                {totals.cuponMensaje}
              </p>
            )}

            <div className="space-y-1.5 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-semibold text-slate-900">
                  {formatPrice(totals.subtotalUsd)}
                </span>
              </div>
              {totals.descuentoVipUsd > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Descuento Club VIP (15%)</span>
                  <span>-{formatPrice(totals.descuentoVipUsd)}</span>
                </div>
              )}
              {totals.descuentoCuponUsd > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Cupón ({couponCode})</span>
                  <span>-{formatPrice(totals.descuentoCuponUsd)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Envío estimado</span>
                <span className="font-semibold text-slate-900">
                  {totals.envioUsd === 0 ? "GRATIS" : formatPrice(totals.envioUsd)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-200 text-sm font-extrabold text-slate-950">
                <span>Total estimado</span>
                <span>{formatPrice(totals.totalUsd)}</span>
              </div>
            </div>

            <Link
              href={
                couponCode
                  ? `/checkout?cupon=${encodeURIComponent(couponCode)}`
                  : "/checkout"
              }
              onClick={() => setCartOpen(false)}
              className="w-full py-3 px-4 rounded-xl bg-[#0B0F19] hover:bg-slate-800 text-[#C3F53C] font-extrabold text-sm flex items-center justify-center gap-2 transition-colors shadow-lg"
            >
              Finalizar Compra y Pagar
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
