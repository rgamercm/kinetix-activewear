"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Zap,
  ShoppingBag,
  User,
  Crown,
  ShieldCheck,
  BookOpen,
  Menu,
  X,
  LogOut,
} from "lucide-react";
import { useStore } from "./StoreContext";

export function Navbar() {
  const pathname = usePathname();
  const {
    user,
    cart,
    setCartOpen,
    currencyMode,
    setCurrencyMode,
    bcvInfo,
    logout,
  } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  const count = cart?.totalUnidades ?? 0;
  const formattedBcv = bcvInfo.tasaVes.toLocaleString("es-VE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const navLinkClass = (active: boolean) =>
    `px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors ${
      active
        ? "bg-slate-900 text-[#C3F53C]"
        : "text-slate-700 hover:text-slate-950 hover:bg-slate-100"
    }`;

  return (
    <header className="no-print sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      {/* Top Announcement & BCV Bar */}
      <div className="bg-gradient-to-r from-[#0B0F19] via-[#131B2E] to-[#0B0F19] border-b border-slate-800/80 text-slate-200 text-xs py-2 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2.5">
          <p className="flex items-center gap-2 min-w-0">
            <span className="inline-block w-2 h-2 rounded-full bg-[#C3F53C] shrink-0 shadow-[0_0_8px_#C3F53C]" />
            <span className="truncate sm:whitespace-normal text-[11px] sm:text-xs">
              Envío gratis desde <strong className="text-white">$75</strong> · Club VIP:{" "}
              <strong className="text-[#C3F53C]">15% OFF permanente</strong> + envío prioritario
            </span>
          </p>
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <span
              className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-[11px] font-mono text-slate-200"
              title={`${bcvInfo.fuente}${bcvInfo.fechaActualizacion ? ` · Actualizado ${bcvInfo.fechaActualizacion.slice(0, 10)}` : ""}`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  bcvInfo.esEnVivo ? "bg-emerald-400" : "bg-amber-400"
                }`}
              />
              BCV:{" "}
              <strong className="text-[#C3F53C]">Bs. {formattedBcv}/$</strong>
            </span>
            <div
              className="inline-flex items-center rounded-full bg-slate-900/90 border border-slate-700/80 p-0.5 text-[11px] font-mono"
              role="group"
              aria-label="Selector de moneda"
            >
              {(
                [
                  { id: "usd", label: "USD" },
                  { id: "usd_ves", label: "USD+Bs" },
                  { id: "ves", label: "Bs" },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setCurrencyMode(m.id)}
                  className={`px-2 py-0.5 rounded-full transition-colors cursor-pointer ${
                    currencyMode === m.id
                      ? "bg-[#C3F53C] text-slate-950 font-bold"
                      : "text-slate-300 hover:text-white"
                  }`}
                  title={`Mostrar precios en ${
                    m.id === "usd"
                      ? "Dólares ($)"
                      : m.id === "usd_ves"
                        ? "Dólares + Bolívares (BCV)"
                        : "Bolívares (BCV)"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 group shrink-0">
          <div className="w-9 h-9 rounded-xl bg-[#0B0F19] text-[#C3F53C] flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
            <Zap className="w-5 h-5 fill-current" />
          </div>
          <div className="leading-tight">
            <span className="font-extrabold tracking-tight text-slate-950 text-lg block">
              KINETIX
            </span>
            <span className="text-[10px] font-bold tracking-[0.2em] text-slate-500 uppercase block">
              Activewear
            </span>
          </div>
        </Link>

        {/* Desktop Links */}
        <nav className="hidden md:flex items-center gap-1">
          <Link href="/#catalogo" className={navLinkClass(pathname === "/")}>
            Catálogo
          </Link>
          <Link href="/vip" className={navLinkClass(pathname === "/vip")}>
            <span className="inline-flex items-center gap-1.5">
              <Crown className="w-4 h-4 text-amber-500" />
              Club VIP
            </span>
          </Link>
          <Link href="/perfil" className={navLinkClass(pathname === "/perfil")}>
            Mis Pedidos
          </Link>
          {user?.rol === "admin" && (
            <Link href="/admin" className={navLinkClass(pathname === "/admin")}>
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                Admin
              </span>
            </Link>
          )}
          <Link
            href="/ingenieria"
            className={`ml-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors inline-flex items-center gap-1 ${
              pathname === "/ingenieria"
                ? "bg-slate-900 text-[#C3F53C] border-slate-900"
                : "text-slate-500 border-slate-200 hover:border-slate-400 hover:text-slate-900"
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            Ingeniería
          </Link>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          {user ? (
            <div className="hidden sm:flex items-center gap-2">
              <Link
                href="/perfil"
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-xs font-semibold transition-colors"
              >
                <User className="w-4 h-4" />
                <span className="max-w-[110px] truncate">{user.nombre.split(" ")[0]}</span>
                {user.vip && (
                  <span className="px-1.5 py-0.5 rounded bg-[#0B0F19] text-[#C3F53C] text-[10px] font-bold">
                    VIP
                  </span>
                )}
              </Link>
              <button
                type="button"
                onClick={logout}
                className="p-2 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                title="Cerrar sesión"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Link
              href="/auth"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 hover:border-slate-900 text-xs font-bold text-slate-800 transition-colors"
            >
              <User className="w-3.5 h-3.5" />
              Ingresar
            </Link>
          )}

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="relative inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#0B0F19] hover:bg-slate-800 text-white text-sm font-semibold transition-colors cursor-pointer shadow-sm"
            aria-label="Abrir carrito"
          >
            <ShoppingBag className="w-4 h-4 text-[#C3F53C]" />
            <span className="hidden sm:inline">Carrito</span>
            <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-[#C3F53C] text-[#0B0F19] text-xs font-extrabold flex items-center justify-center">
              {count}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2 rounded-xl text-slate-700 hover:bg-slate-100 cursor-pointer"
            aria-label="Menú"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1.5">
          <Link
            href="/#catalogo"
            onClick={() => setMobileOpen(false)}
            className="block px-3 py-2 rounded-lg text-sm font-semibold text-slate-800 hover:bg-slate-100"
          >
            Catálogo Deportivo
          </Link>
          <Link
            href="/vip"
            onClick={() => setMobileOpen(false)}
            className="block px-3 py-2 rounded-lg text-sm font-semibold text-slate-800 hover:bg-slate-100"
          >
            Club Kinetix VIP (15% OFF)
          </Link>
          <Link
            href="/perfil"
            onClick={() => setMobileOpen(false)}
            className="block px-3 py-2 rounded-lg text-sm font-semibold text-slate-800 hover:bg-slate-100"
          >
            Mi Perfil y Pedidos
          </Link>
          {user?.rol === "admin" && (
            <Link
              href="/admin"
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm font-semibold text-emerald-700 hover:bg-emerald-50"
            >
              Panel Administrativo
            </Link>
          )}
          <Link
            href="/ingenieria"
            onClick={() => setMobileOpen(false)}
            className="block px-3 py-2 rounded-lg text-sm font-semibold text-slate-600 hover:bg-slate-100"
          >
            Ingeniería del Proyecto (Scrum / DER)
          </Link>
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
            {user ? (
              <button
                type="button"
                onClick={() => {
                  logout();
                  setMobileOpen(false);
                }}
                className="text-xs font-semibold text-rose-600 px-3 py-1.5"
              >
                Cerrar sesión ({user.nombre.split(" ")[0]})
              </button>
            ) : (
              <Link
                href="/auth"
                onClick={() => setMobileOpen(false)}
                className="text-xs font-bold text-slate-900 px-3 py-1.5"
              >
                Iniciar Sesión / Registrarse →
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
