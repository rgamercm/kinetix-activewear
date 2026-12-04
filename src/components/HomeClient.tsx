"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  SlidersHorizontal,
  ArrowRight,
  Crown,
  Truck,
  ShieldCheck,
  CreditCard,
  Sparkles,
  Zap,
} from "lucide-react";
import type { ProductDTO } from "@/lib/domain";
import { ProductCard } from "./ProductCard";
import { useStore } from "./StoreContext";

interface CategoryItem {
  id: number;
  nombre: string;
  slug: string;
  descripcion: string;
}

export function HomeClient({
  initialProducts,
  categories,
}: {
  initialProducts: ProductDTO[];
  categories: CategoryItem[];
}) {
  const { user, formatPrice } = useStore();
  const [selectedCategory, setSelectedCategory] = useState("todas");
  const [selectedGender, setSelectedGender] = useState("Todos");
  const [selectedSize, setSelectedSize] = useState("Todas");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("destacados");

  const filteredProducts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const list = initialProducts.filter((p) => {
      if (selectedCategory !== "todas" && p.categoriaSlug !== selectedCategory) {
        return false;
      }
      if (selectedGender !== "Todos" && p.genero !== selectedGender) {
        return false;
      }
      if (
        selectedSize !== "Todas" &&
        !p.variantes.some((v) => v.talla === selectedSize && v.stock > 0)
      ) {
        return false;
      }
      if (
        q &&
        !p.nombre.toLowerCase().includes(q) &&
        !p.descripcion.toLowerCase().includes(q) &&
        !p.categoriaNombre.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    if (sortBy === "precio_asc") {
      return [...list].sort((a, b) => a.precioUsd - b.precioUsd);
    }
    if (sortBy === "precio_desc") {
      return [...list].sort((a, b) => b.precioUsd - a.precioUsd);
    }
    return list;
  }, [
    initialProducts,
    selectedCategory,
    selectedGender,
    selectedSize,
    searchTerm,
    sortBy,
  ]);

  const sizes = ["Todas", "XS", "S", "M", "L", "XL", "Única"];

  return (
    <div>
      {/* Editorial Hero Section */}
      <section className="relative bg-[#0B0F19] text-white overflow-hidden">
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "radial-gradient(circle at 75% 30%, #C3F53C 0%, transparent 45%), radial-gradient(circle at 15% 80%, #38BDF8 0%, transparent 40%)",
          }}
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-18 relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-bold text-[#C3F53C]">
              <Zap className="w-3.5 h-3.5 fill-current" />
              COLECCIÓN RENDIMIENTO 2026 · TECNOLOGÍA AERODRY
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.06]">
              Entrena sin límites.{" "}
              <span className="text-[#C3F53C]">Ingeniería textil</span> en cada
              movimiento.
            </h1>

            <p className="text-slate-300 text-base sm:text-lg max-w-2xl leading-relaxed">
              Prendas compresivas 4-Way Stretch, camisetas Dry-Fit ultra
              transpirables y accesorios diseñados para gimnasio, running y
              entrenamiento funcional. Compra directa o únete al{" "}
              <strong className="text-white">Club Kinetix VIP</strong> con 15%
              de descuento permanente.
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <a
                href="#catalogo"
                className="px-6 py-3.5 rounded-xl bg-[#C3F53C] hover:bg-[#b2ea21] text-[#0B0F19] font-extrabold text-sm inline-flex items-center gap-2 transition-colors shadow-lg shadow-lime-500/20"
              >
                Explorar Catálogo
                <ArrowRight className="w-4 h-4" />
              </a>
              <Link
                href="/vip"
                className="px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-bold text-sm inline-flex items-center gap-2 transition-colors"
              >
                <Crown className="w-4 h-4 text-[#C3F53C]" />
                {user?.vip ? "Mi Membresía VIP Activa" : "Conocer Club VIP (-15%)"}
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-white/10 max-w-lg text-xs">
              <div>
                <p className="text-xl font-black text-[#C3F53C]">+40%</p>
                <p className="text-slate-400">Evaporación rápida</p>
              </div>
              <div>
                <p className="text-xl font-black text-white">15% OFF</p>
                <p className="text-slate-400">Miembros Club VIP</p>
              </div>
              <div>
                <p className="text-xl font-black text-white">4 Métodos</p>
                <p className="text-slate-400">Tarjeta, Pago Móvil, USDT</p>
              </div>
            </div>
          </div>

          {/* Showcase Mosaic */}
          <div className="lg:col-span-5 grid grid-cols-2 gap-3.5">
            <Link
              href="/producto/camiseta-aerodry-pro"
              className="group relative rounded-2xl overflow-hidden bg-slate-800 border border-white/10 aspect-square shadow-2xl"
            >
              <img
                src="/products/aerodry-tee.jpg"
                alt="Camiseta Técnica AeroDry Pro"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-slate-950/90 to-transparent">
                <p className="text-xs font-bold text-white">AeroDry Pro</p>
                <p className="text-[11px] text-[#C3F53C] font-bold">{formatPrice(38)}</p>
              </div>
            </Link>

            <Link
              href="/producto/short-velocity-7"
              className="group relative rounded-2xl overflow-hidden bg-slate-800 border border-white/10 aspect-square shadow-2xl translate-y-4"
            >
              <img
                src="/products/velocity-shorts.jpg"
                alt='Short Híbrido Velocity 7"'
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-slate-950/90 to-transparent">
                <p className="text-xs font-bold text-white">Velocity 7&quot;</p>
                <p className="text-[11px] text-[#C3F53C] font-bold">{formatPrice(42)}</p>
              </div>
            </Link>

            <Link
              href="/producto/hoodie-apex-fleece"
              className="group relative rounded-2xl overflow-hidden bg-slate-800 border border-white/10 aspect-square shadow-2xl col-span-2 max-h-52"
            >
              <img
                src="/products/apex-hoodie.jpg"
                alt="Hoodie Térmico Apex Fleece"
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-slate-950/90 to-transparent flex items-end justify-between">
                <div>
                  <span className="text-[10px] uppercase tracking-widest text-[#C3F53C] font-bold">
                    Edición ThermoLock
                  </span>
                  <p className="text-sm font-extrabold text-white">
                    Hoodie Térmico Apex Fleece
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-[#C3F53C] text-[#0B0F19] text-xs font-black">
                  {formatPrice(68)}
                </span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Value Pillars */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 grid grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center text-slate-900 shrink-0">
              <Truck className="w-4 h-4" />
            </div>
            <div>
              <p className="font-bold text-slate-950">Envío Nacional e Intl.</p>
              <p className="text-slate-500">Gratis desde $75 o con VIP</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center text-slate-900 shrink-0">
              <CreditCard className="w-4 h-4" />
            </div>
            <div>
              <p className="font-bold text-slate-950">Pasarela Multi-método</p>
              <p className="text-slate-500">Tarjeta, Pago Móvil, USDT</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center text-slate-900 shrink-0">
              <Crown className="w-4 h-4 text-amber-500" />
            </div>
            <div>
              <p className="font-bold text-slate-950">Club Kinetix VIP</p>
              <p className="text-slate-500">15% OFF directo + prioridad</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center text-slate-900 shrink-0">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
            </div>
            <div>
              <p className="font-bold text-slate-950">Stock Real por SKU</p>
              <p className="text-slate-500">Reserva transaccional SQL</p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-4">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-950">
              Categorías Técnicas
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Filtra instantáneamente por línea de equipamiento deportivo
            </p>
          </div>
          {selectedCategory !== "todas" && (
            <button
              type="button"
              onClick={() => setSelectedCategory("todas")}
              className="text-xs font-bold text-slate-900 underline cursor-pointer"
            >
              Ver todas
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          {categories.map((cat) => {
            const active = selectedCategory === cat.slug;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setSelectedCategory(active ? "todas" : cat.slug);
                  document
                    .getElementById("catalogo")
                    ?.scrollIntoView({ behavior: "smooth" });
                }}
                className={`text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                  active
                    ? "bg-[#0B0F19] text-white border-[#0B0F19] shadow-lg"
                    : "bg-white hover:border-slate-400 border-slate-200 text-slate-950"
                }`}
              >
                <p
                  className={`text-sm font-extrabold ${
                    active ? "text-[#C3F53C]" : "text-slate-950"
                  }`}
                >
                  {cat.nombre}
                </p>
                <p
                  className={`text-xs mt-1 line-clamp-2 ${
                    active ? "text-slate-300" : "text-slate-500"
                  }`}
                >
                  {cat.descripcion}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Catalog Section */}
      <section
        id="catalogo"
        className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-6"
      >
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar camisetas, leggings, shorts, bolsos..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-slate-900"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 mr-1">
                <SlidersHorizontal className="w-3.5 h-3.5" />
                Filtros:
              </span>

              {(["Todos", "Mujer", "Hombre", "Unisex"] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setSelectedGender(g)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    selectedGender === g
                      ? "bg-[#0B0F19] text-[#C3F53C]"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {g}
                </button>
              ))}

              <select
                value={selectedSize}
                onChange={(e) => setSelectedSize(e.target.value)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs font-bold text-slate-800 focus:outline-none"
                aria-label="Filtrar por talla"
              >
                {sizes.map((s) => (
                  <option key={s} value={s}>
                    Talla: {s}
                  </option>
                ))}
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs font-bold text-slate-800 focus:outline-none"
                aria-label="Ordenar catálogo"
              >
                <option value="destacados">Orden: Destacados</option>
                <option value="precio_asc">Precio: Menor a Mayor</option>
                <option value="precio_desc">Precio: Mayor a Menor</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-500 border-t border-slate-100 pt-3">
            <span>
              Mostrando <strong>{filteredProducts.length}</strong> de{" "}
              {initialProducts.length} productos técnicos
            </span>
            <span className="font-mono text-[11px] bg-lime-50 text-lime-900 px-2 py-0.5 rounded border border-lime-200">
              Cupones activos: KINETIX10 (-10%) · FIT20 (-20%) · BIENVENIDO5 (-$5)
            </span>
          </div>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
            <p className="font-bold text-slate-900">
              No encontramos prendas con esos filtros.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("todas");
                setSelectedGender("Todos");
                setSelectedSize("Todas");
                setSearchTerm("");
              }}
              className="mt-4 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold cursor-pointer"
            >
              Limpiar filtros
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Club Kinetix VIP CTA Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-14">
        <div className="rounded-3xl bg-gradient-to-br from-[#0B0F19] via-slate-900 to-slate-800 text-white p-7 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center border border-slate-800 shadow-xl">
          <div className="lg:col-span-8 space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C3F53C]/15 text-[#C3F53C] text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              MODELO DE SUSCRIPCIÓN RECURRENTE
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
              Únete a Club Kinetix VIP y desbloquea 15% OFF automático en cada compra
            </h2>
            <p className="text-sm text-slate-300 max-w-2xl">
              Incluye envío gratuito sin mínimo de compra, acceso anticipado a
              nuevos lanzamientos y soporte prioritario desde $14.99/mes (cancela
              cuando quieras).
            </p>
          </div>
          <div className="lg:col-span-4 flex lg:justify-end">
            <Link
              href="/vip"
              className="px-6 py-4 rounded-2xl bg-[#C3F53C] hover:bg-[#b2ea21] text-[#0B0F19] font-extrabold text-sm inline-flex items-center gap-2 transition-colors shadow-lg"
            >
              <Crown className="w-4 h-4" />
              Activar Membresía VIP
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
