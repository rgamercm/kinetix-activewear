"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import type { CartSummaryDTO } from "@/lib/domain";
import { DEFAULT_REF_RATE_VES } from "@/lib/pricing";

export interface AuthUser {
  id: number;
  nombre: string;
  email: string;
  telefono: string | null;
  rol: "cliente" | "admin";
  vip: {
    id: number;
    plan: string;
    descuento_pct: number;
    envio_gratis: boolean;
    fecha_fin: string;
  } | null;
}

interface ToastMessage {
  id: number;
  text: string;
  type: "ok" | "err";
}

interface StoreContextValue {
  user: AuthUser | null;
  authLoading: boolean;
  cart: CartSummaryDTO | null;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  couponCode: string;
  setCouponCode: (code: string) => void;
  showVes: boolean;
  setShowVes: (v: boolean) => void;
  formatPrice: (usd: number) => string;
  refreshAuth: () => Promise<void>;
  refreshCart: (overrideCoupon?: string) => Promise<void>;
  addToCart: (varianteId: number, cantidad?: number) => Promise<boolean>;
  updateCartItem: (itemId: number, cantidad: number) => Promise<void>;
  removeCartItem: (itemId: number) => Promise<void>;
  logout: () => Promise<void>;
  notify: (text: string, type?: "ok" | "err") => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [cart, setCart] = useState<CartSummaryDTO | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [showVes, setShowVes] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const notify = useCallback((text: string, type: "ok" | "err" = "ok") => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev, { id, text, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const refreshAuth = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user ?? null);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const refreshCart = useCallback(
    async (overrideCoupon?: string) => {
      try {
        const code = (overrideCoupon ?? couponCode).trim();
        const url = code
          ? `/api/carrito?cupon=${encodeURIComponent(code)}`
          : "/api/carrito";
        const res = await fetch(url, { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          setCart(data);
        }
      } catch {
        // silent fallback
      }
    },
    [couponCode]
  );

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : { user: null }))
      .then((data) => {
        if (active) setUser(data.user ?? null);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });

    fetch("/api/carrito", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data) setCart(data);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  const addToCart = useCallback(
    async (varianteId: number, cantidad = 1): Promise<boolean> => {
      try {
        const res = await fetch("/api/carrito", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ varianteId, cantidad, cupon: couponCode }),
        });
        const data = await res.json();
        if (!res.ok) {
          notify(data.error || "No se pudo agregar al carrito.", "err");
          return false;
        }
        setCart(data);
        setCartOpen(true);
        notify("Prenda añadida al carrito.");
        return true;
      } catch {
        notify("Error de red agregando al carrito.", "err");
        return false;
      }
    },
    [couponCode, notify]
  );

  const updateCartItem = useCallback(
    async (itemId: number, cantidad: number) => {
      const res = await fetch("/api/carrito", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId, cantidad, cupon: couponCode }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || "Stock insuficiente.", "err");
        return;
      }
      setCart(data);
    },
    [couponCode, notify]
  );

  const removeCartItem = useCallback(
    async (itemId: number) => {
      const res = await fetch(
        `/api/carrito?itemId=${itemId}&cupon=${encodeURIComponent(couponCode)}`,
        { method: "DELETE" }
      );
      if (res.ok) {
        const data = await res.json();
        setCart(data);
        notify("Ítem eliminado del carrito.");
      }
    },
    [couponCode, notify]
  );

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    await refreshCart("");
    setCouponCode("");
    notify("Sesión cerrada correctamente.");
  }, [notify, refreshCart]);

  const formatPrice = useCallback(
    (usd: number) => {
      const formattedUsd = `$${Number(usd).toFixed(2)}`;
      if (!showVes) return formattedUsd;
      const ves = (Number(usd) * DEFAULT_REF_RATE_VES).toLocaleString("es-VE", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
      return `${formattedUsd} (Bs. ${ves})`;
    },
    [showVes]
  );

  return (
    <StoreContext.Provider
      value={{
        user,
        authLoading,
        cart,
        cartOpen,
        setCartOpen,
        couponCode,
        setCouponCode,
        showVes,
        setShowVes,
        formatPrice,
        refreshAuth,
        refreshCart,
        addToCart,
        updateCartItem,
        removeCartItem,
        logout,
        notify,
      }}
    >
      {children}
      <div className="no-print fixed bottom-5 right-5 z-[90] flex flex-col gap-2 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`px-4 py-3 rounded-xl shadow-xl text-sm font-medium border backdrop-blur-md pointer-events-auto transition-all ${
              t.type === "err"
                ? "bg-rose-950/95 text-rose-100 border-rose-700"
                : "bg-[#0B0F19]/95 text-white border-lime-400/40"
            }`}
          >
            {t.text}
          </div>
        ))}
      </div>
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore debe usarse dentro de StoreProvider.");
  return ctx;
}
