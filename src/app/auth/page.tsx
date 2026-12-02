"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Zap, ShieldCheck, Crown, ArrowRight } from "lucide-react";
import { useStore } from "@/components/StoreContext";

export default function AuthPage() {
  const router = useRouter();
  const { refreshAuth, refreshCart, notify } = useStore();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [telefono, setTelefono] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const endpoint =
        mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "login"
          ? { email, password }
          : { nombre, email, telefono, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || "Error de autenticación.", "err");
        return;
      }
      await refreshAuth();
      await refreshCart();
      notify(
        mode === "login"
          ? `Bienvenido de nuevo, ${data.user.nombre}`
          : `Cuenta creada. ¡Bienvenido a Kinetix, ${data.user.nombre}!`
      );
      router.push("/");
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (role: "vip" | "admin") => {
    setMode("login");
    if (role === "vip") {
      setEmail("cliente@kinetix.fit");
      setPassword("Kinetix2026!");
    } else {
      setEmail("admin@kinetix.fit");
      setPassword("AdminKinetix2026!");
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
        <div className="bg-[#0B0F19] text-white p-6 text-center space-y-2">
          <div className="w-11 h-11 rounded-2xl bg-[#C3F53C] text-[#0B0F19] flex items-center justify-center mx-auto">
            <Zap className="w-6 h-6 fill-current" />
          </div>
          <h1 className="text-xl font-black">
            {mode === "login" ? "Iniciar Sesión" : "Crear Cuenta Kinetix"}
          </h1>
          <p className="text-xs text-slate-400">
            Accede a tu carrito sincronizado, historial de pedidos y Club VIP
          </p>
        </div>

        <div className="p-6 space-y-5">
          {/* Switch tabs */}
          <div className="grid grid-cols-2 p-1 rounded-xl bg-slate-100">
            <button
              type="button"
              onClick={() => setMode("login")}
              className={`py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                mode === "login"
                  ? "bg-white text-slate-950 shadow-xs"
                  : "text-slate-500"
              }`}
            >
              Ya tengo cuenta
            </button>
            <button
              type="button"
              onClick={() => setMode("register")}
              className={`py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                mode === "register"
                  ? "bg-white text-slate-950 shadow-xs"
                  : "text-slate-500"
              }`}
            >
              Registrarme
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === "register" && (
              <>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Nombre completo
                  </label>
                  <input
                    type="text"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    placeholder="Roger García"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-slate-950"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Teléfono (opcional)
                  </label>
                  <input
                    type="text"
                    value={telefono}
                    onChange={(e) => setTelefono(e.target.value)}
                    placeholder="+58 414-0000000"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-slate-950"
                  />
                </div>
              </>
            )}

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Correo electrónico
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="correo@ejemplo.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-slate-950"
                required
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Contraseña
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-slate-950"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-[#0B0F19] hover:bg-slate-800 text-[#C3F53C] font-extrabold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              {loading
                ? "Procesando..."
                : mode === "login"
                  ? "Entrar a mi cuenta"
                  : "Crear cuenta"}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Demo Credentials */}
          <div className="pt-4 border-t border-slate-100 space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 text-center">
              Acceso rápido para evaluación docente
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => fillDemo("vip")}
                className="p-2.5 rounded-xl border border-amber-200 bg-amber-50 hover:bg-amber-100 text-xs font-bold text-slate-900 inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Crown className="w-3.5 h-3.5 text-amber-600" />
                Cliente VIP
              </button>
              <button
                type="button"
                onClick={() => fillDemo("admin")}
                className="p-2.5 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-xs font-bold text-slate-900 inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                Admin Tienda
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
