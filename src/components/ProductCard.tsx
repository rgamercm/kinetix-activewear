"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Star, ShoppingBag, Sparkles } from "lucide-react";
import type { ProductDTO } from "@/lib/domain";
import { useStore } from "./StoreContext";

export function ProductCard({ product }: { product: ProductDTO }) {
  const { addToCart, formatPrice, user } = useStore();
  const availableVariants = product.variantes.filter((v) => v.stock > 0);
  const defaultVariant = availableVariants[0] ?? product.variantes[0];
  const [selectedVariantId, setSelectedVariantId] = useState<number>(
    defaultVariant?.id ?? 0
  );
  const [adding, setAdding] = useState(false);

  const uniqueColors = Array.from(
    new Map(
      product.variantes.map((v) => [v.color, { color: v.color, hex: v.colorHex }])
    ).values()
  );

  const vipActive = Boolean(user?.vip);
  const vipPrice = Math.round(product.precioUsd * 0.85 * 100) / 100;

  const handleQuickAdd = async () => {
    if (!selectedVariantId) return;
    setAdding(true);
    await addToCart(selectedVariantId, 1);
    setAdding(false);
  };

  return (
    <article className="group bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-xl hover:border-slate-300 transition-all duration-300 flex flex-col">
      <Link
        href={`/producto/${product.slug}`}
        className="relative aspect-square bg-[#F1F5F9] overflow-hidden block"
      >
        <img
          src={product.imagenUrl}
          alt={product.nombre}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className="px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-xs text-[11px] font-bold text-slate-900 shadow-xs">
            {product.genero}
          </span>
          {product.destacado && (
            <span className="px-2.5 py-1 rounded-full bg-[#0B0F19] text-[#C3F53C] text-[11px] font-bold inline-flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> Top
            </span>
          )}
        </div>
        {product.stockTotal === 0 && (
          <div className="absolute inset-0 bg-slate-950/50 flex items-center justify-center">
            <span className="px-3 py-1 rounded-full bg-white text-slate-950 text-xs font-extrabold">
              Agotado
            </span>
          </div>
        )}
      </Link>

      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
          <span className="font-semibold uppercase tracking-wider text-[10px]">
            {product.categoriaNombre}
          </span>
          <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            {product.ratingPromedio.toFixed(1)}
            {product.totalResenas > 0 && (
              <span className="text-slate-400">({product.totalResenas})</span>
            )}
          </span>
        </div>

        <Link
          href={`/producto/${product.slug}`}
          className="font-bold text-slate-950 text-base leading-snug hover:text-slate-700 line-clamp-1"
        >
          {product.nombre}
        </Link>

        {/* Color swatches */}
        <div className="flex items-center gap-1.5 mt-2.5">
          {uniqueColors.map((c) => (
            <span
              key={c.color}
              title={c.color}
              className="w-3.5 h-3.5 rounded-full border border-slate-300 shadow-2xs"
              style={{ backgroundColor: c.hex }}
            />
          ))}
          <span className="text-[11px] text-slate-500 ml-1">
            {product.stockTotal} disp.
          </span>
        </div>

        {/* Quick Variant Size Selector */}
        {availableVariants.length > 0 && (
          <div className="mt-3">
            <select
              value={selectedVariantId}
              onChange={(e) => setSelectedVariantId(Number(e.target.value))}
              className="w-full text-xs font-medium px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-slate-800 focus:outline-none focus:border-slate-900"
              aria-label={`Variante para ${product.nombre}`}
            >
              {availableVariants.map((v) => (
                <option key={v.id} value={v.id}>
                  Talla {v.talla} · {v.color} ({v.stock} u.)
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="mt-auto pt-4 flex items-end justify-between gap-2">
          <div>
            {vipActive ? (
              <div>
                <span className="text-xs line-through text-slate-400 block">
                  {formatPrice(product.precioUsd)}
                </span>
                <span className="text-base font-extrabold text-emerald-700">
                  {formatPrice(vipPrice)}{" "}
                  <span className="text-[10px] font-bold bg-lime-100 text-lime-900 px-1.5 py-0.5 rounded">
                    VIP
                  </span>
                </span>
              </div>
            ) : (
              <div>
                <span className="text-lg font-extrabold text-slate-950 block">
                  {formatPrice(product.precioUsd)}
                </span>
                <span className="text-[11px] text-emerald-700 font-semibold">
                  {formatPrice(vipPrice)} con Club VIP
                </span>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleQuickAdd}
            disabled={adding || availableVariants.length === 0}
            className="px-3.5 py-2.5 rounded-xl bg-[#0B0F19] hover:bg-slate-800 disabled:bg-slate-300 text-[#C3F53C] disabled:text-slate-500 text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            {adding ? "..." : "Añadir"}
          </button>
        </div>
      </div>
    </article>
  );
}
