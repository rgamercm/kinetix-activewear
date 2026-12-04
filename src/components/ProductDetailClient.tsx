"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Star,
  ShoppingBag,
  CheckCircle2,
  Ruler,
  Truck,
  Crown,
} from "lucide-react";
import type { ProductDTO } from "@/lib/domain";
import { useStore } from "./StoreContext";

interface ReviewItem {
  id: number;
  usuarioNombre: string;
  calificacion: number;
  comentario: string;
  creadoEn: string;
}

export function ProductDetailClient({
  product,
  initialReviews,
}: {
  product: ProductDTO;
  initialReviews: ReviewItem[];
}) {
  const { addToCart, formatPrice, user, notify } = useStore();
  const [reviews, setReviews] = useState<ReviewItem[]>(initialReviews);

  const colors = useMemo(
    () =>
      Array.from(
        new Map(
          product.variantes.map((v) => [
            v.color,
            { color: v.color, hex: v.colorHex },
          ])
        ).values()
      ),
    [product.variantes]
  );

  const [selectedColor, setSelectedColor] = useState<string>(
    colors[0]?.color ?? ""
  );

  const variantsForColor = useMemo(
    () => product.variantes.filter((v) => v.color === selectedColor),
    [product.variantes, selectedColor]
  );

  const [selectedSize, setSelectedSize] = useState<string>(
    variantsForColor.find((v) => v.stock > 0)?.talla ??
      variantsForColor[0]?.talla ??
      ""
  );
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const activeVariant =
    variantsForColor.find((v) => v.talla === selectedSize) ??
    variantsForColor[0] ??
    product.variantes[0];

  const handleSelectColor = (color: string) => {
    setSelectedColor(color);
    const matching = product.variantes.filter((v) => v.color === color);
    const firstValid = matching.find((v) => v.stock > 0) ?? matching[0];
    if (firstValid) setSelectedSize(firstValid.talla);
    setQty(1);
  };

  const handleAdd = async () => {
    if (!activeVariant || activeVariant.stock <= 0) return;
    setAdding(true);
    await addToCart(activeVariant.id, qty);
    setAdding(false);
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      notify("Inicia sesión para publicar una reseña.", "err");
      return;
    }
    setSubmittingReview(true);
    try {
      const res = await fetch("/api/resenas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productoId: product.id,
          calificacion: rating,
          comentario: comment,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || "No se pudo guardar la reseña.", "err");
      } else {
        setReviews((prev) => {
          const filtered = prev.filter((r) => r.id !== data.resena.id);
          return [data.resena, ...filtered];
        });
        setComment("");
        notify("¡Reseña publicada con éxito!");
      }
    } finally {
      setSubmittingReview(false);
    }
  };

  const vipPrice = Math.round(product.precioUsd * 0.85 * 100) / 100;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-12">
      <Link
        href="/#catalogo"
        className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-slate-950"
      >
        <ArrowLeft className="w-4 h-4" />
        Volver al catálogo
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Product Image */}
        <div className="lg:col-span-6 bg-[#F1F5F9] rounded-3xl border border-slate-200 overflow-hidden aspect-square">
          <img
            src={product.imagenUrl}
            alt={product.nombre}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Product Info */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs mb-2">
              <span className="px-2.5 py-1 rounded-full bg-slate-900 text-[#C3F53C] font-bold">
                {product.categoriaNombre}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-slate-200 text-slate-800 font-bold">
                {product.genero}
              </span>
              <span className="inline-flex items-center gap-1 font-bold text-slate-700 ml-auto">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                {product.ratingPromedio.toFixed(1)} ({reviews.length} reseñas)
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-black text-slate-950 tracking-tight">
              {product.nombre}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 mt-3 leading-relaxed">
              {product.descripcion}
            </p>
          </div>

          {/* Price Block */}
          <div className="p-4 rounded-2xl bg-white border border-slate-200 flex flex-wrap items-center justify-between gap-4">
            <div>
              {user?.vip ? (
                <>
                  <span className="text-xs line-through text-slate-400 block">
                    Precio regular: {formatPrice(product.precioUsd)}
                  </span>
                  <span className="text-3xl font-black text-emerald-700">
                    {formatPrice(vipPrice)}
                  </span>
                </>
              ) : (
                <>
                  <span className="text-3xl font-black text-slate-950 block">
                    {formatPrice(product.precioUsd)}
                  </span>
                  <span className="text-xs font-bold text-emerald-700 inline-flex items-center gap-1 mt-0.5">
                    <Crown className="w-3.5 h-3.5 text-amber-500" />
                    {formatPrice(vipPrice)} con Club Kinetix VIP (-15%)
                  </span>
                </>
              )}
            </div>
            {activeVariant && (
              <div className="text-right">
                <span className="text-[11px] font-mono text-slate-500 block">
                  SKU: {activeVariant.sku}
                </span>
                <span
                  className={`text-xs font-bold ${
                    activeVariant.stock > 0 ? "text-emerald-700" : "text-rose-600"
                  }`}
                >
                  {activeVariant.stock > 0
                    ? `${activeVariant.stock} unidades disponibles`
                    : "Sin stock en esta variante"}
                </span>
              </div>
            )}
          </div>

          {/* Color Selector */}
          <div className="space-y-2.5">
            <label className="text-xs font-extrabold uppercase tracking-wider text-slate-700 block">
              Color: <span className="text-slate-950">{selectedColor}</span>
            </label>
            <div className="flex flex-wrap gap-2.5">
              {colors.map((c) => {
                const active = c.color === selectedColor;
                return (
                  <button
                    key={c.color}
                    type="button"
                    onClick={() => handleSelectColor(c.color)}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                      active
                        ? "border-slate-950 bg-slate-950 text-white"
                        : "border-slate-300 bg-white text-slate-800 hover:border-slate-600"
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-white/50"
                      style={{ backgroundColor: c.hex }}
                    />
                    {c.color}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Size Selector */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                Talla: <span className="text-slate-950">{selectedSize}</span>
              </label>
              <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                <Ruler className="w-3.5 h-3.5" /> Ajuste atlético estándar
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {variantsForColor.map((v) => {
                const active = v.talla === selectedSize;
                return (
                  <button
                    key={v.id}
                    type="button"
                    disabled={v.stock <= 0}
                    onClick={() => {
                      setSelectedSize(v.talla);
                      setQty(1);
                    }}
                    className={`min-w-[56px] px-3.5 py-2.5 rounded-xl border text-xs font-extrabold transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                      active
                        ? "border-[#0B0F19] bg-[#C3F53C] text-[#0B0F19]"
                        : "border-slate-300 bg-white text-slate-800 hover:border-slate-900"
                    }`}
                  >
                    {v.talla}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Add to Cart */}
          <div className="flex items-center gap-3 pt-2">
            <div className="inline-flex items-center border border-slate-300 rounded-xl bg-white">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="px-3.5 py-3 text-sm font-bold text-slate-800 cursor-pointer"
              >
                -
              </button>
              <span className="px-3 text-sm font-extrabold">{qty}</span>
              <button
                type="button"
                onClick={() =>
                  setQty((q) =>
                    Math.min(activeVariant?.stock ?? 1, q + 1)
                  )
                }
                className="px-3.5 py-3 text-sm font-bold text-slate-800 cursor-pointer"
              >
                +
              </button>
            </div>

            <button
              type="button"
              onClick={handleAdd}
              disabled={adding || !activeVariant || activeVariant.stock <= 0}
              className="flex-1 py-3.5 px-6 rounded-xl bg-[#0B0F19] hover:bg-slate-800 disabled:bg-slate-300 text-[#C3F53C] font-extrabold text-sm inline-flex items-center justify-center gap-2 transition-colors shadow-lg cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              {adding ? "Agregando..." : "Agregar al Carrito"}
            </button>
          </div>

          {/* Specs */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">
              Especificaciones Técnicas
            </h2>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {Object.entries(product.especificaciones).map(([key, val]) => (
                <div key={key} className="p-2.5 rounded-xl bg-slate-50">
                  <dt className="text-slate-500 capitalize font-semibold">
                    {key.replace(/_/g, " ")}
                  </dt>
                  <dd className="text-slate-950 font-bold mt-0.5">{val}</dd>
                </div>
              ))}
            </dl>
            <div className="pt-2 border-t border-slate-100 flex items-center gap-2 text-xs text-slate-600">
              <Truck className="w-4 h-4 text-emerald-600" />
              Despacho en 24–48 horas · Garantía de costura y tejido 90 días.
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6 border-t border-slate-200">
        <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
          <h2 className="text-lg font-black text-slate-950">
            Deja tu reseña
          </h2>
          <form onSubmit={handleSubmitReview} className="space-y-3">
            <div>
              <label className="text-xs font-bold text-slate-600 block mb-1">
                Calificación
              </label>
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setRating(n)}
                    className="p-1.5 rounded-lg border border-slate-200 cursor-pointer"
                  >
                    <Star
                      className={`w-5 h-5 ${
                        n <= rating
                          ? "fill-amber-400 text-amber-400"
                          : "text-slate-300"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-600 block mb-1">
                Tu experiencia con esta prenda
              </label>
              <textarea
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Comodidad, talla, respirabilidad..."
                className="w-full p-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-slate-900"
                required
              />
            </div>

            <button
              type="submit"
              disabled={submittingReview}
              className="w-full py-2.5 rounded-xl bg-slate-950 text-[#C3F53C] text-xs font-extrabold hover:bg-slate-800 cursor-pointer"
            >
              {user
                ? submittingReview
                  ? "Publicando..."
                  : "Publicar Reseña"
                : "Inicia sesión para reseñar"}
            </button>
          </form>
        </div>

        <div className="lg:col-span-7 space-y-3">
          <h2 className="text-lg font-black text-slate-950">
            Opiniones de Atletas ({reviews.length})
          </h2>
          {reviews.length === 0 ? (
            <p className="text-sm text-slate-500 bg-white p-6 rounded-2xl border border-slate-200">
              Sé el primero en reseñar este producto.
            </p>
          ) : (
            reviews.map((r) => (
              <div
                key={r.id}
                className="bg-white p-5 rounded-2xl border border-slate-200 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-slate-950">
                      {r.usuarioNombre}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full font-semibold">
                      <CheckCircle2 className="w-3 h-3" /> Verificado
                    </span>
                  </div>
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: r.calificacion }).map((_, i) => (
                      <Star
                        key={i}
                        className="w-3.5 h-3.5 fill-amber-400 text-amber-400"
                      />
                    ))}
                  </div>
                </div>
                <p className="text-sm text-slate-700">{r.comentario}</p>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
