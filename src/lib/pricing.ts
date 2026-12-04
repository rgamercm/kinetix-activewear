import crypto from "node:crypto";

export interface CartCalcItem {
  precioUsd: number;
  cantidad: number;
}

export interface CouponRecord {
  codigo: string;
  tipo: "porcentaje" | "fijo";
  valor: number;
  minimo_usd: number;
  activo: boolean;
  expira_en: string | Date | null;
}

export interface TotalsResult {
  subtotalUsd: number;
  descuentoVipUsd: number;
  descuentoCuponUsd: number;
  envioUsd: number;
  totalUsd: number;
  cuponValido: boolean;
  cuponMensaje: string | null;
}

export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export const FREE_SHIPPING_THRESHOLD_USD = 75;
export const STANDARD_SHIPPING_USD = 6.5;
export const VIP_DISCOUNT_PCT = 15;
export const DEFAULT_REF_RATE_VES = 935.48;

export function calculateTotals(params: {
  items: CartCalcItem[];
  isVipActive: boolean;
  coupon?: CouponRecord | null;
  couponCodeInput?: string | null;
}): TotalsResult {
  const subtotalUsd = round2(
    params.items.reduce(
      (acc, item) => acc + Number(item.precioUsd) * Number(item.cantidad),
      0
    )
  );

  const descuentoVipUsd = params.isVipActive
    ? round2(subtotalUsd * (VIP_DISCOUNT_PCT / 100))
    : 0;

  let descuentoCuponUsd = 0;
  let cuponValido = false;
  let cuponMensaje: string | null = null;

  const afterVip = Math.max(0, round2(subtotalUsd - descuentoVipUsd));

  if (params.couponCodeInput && params.couponCodeInput.trim().length > 0) {
    const c = params.coupon;
    if (!c || !c.activo) {
      cuponMensaje = "El cupón ingresado no existe o no está activo.";
    } else if (c.expira_en && new Date(c.expira_en).getTime() < Date.now()) {
      cuponMensaje = "El cupón ha expirado.";
    } else if (subtotalUsd < Number(c.minimo_usd)) {
      cuponMensaje = `Compra mínima de $${Number(c.minimo_usd).toFixed(2)} requerida para ${c.codigo}.`;
    } else {
      cuponValido = true;
      if (c.tipo === "porcentaje") {
        descuentoCuponUsd = round2(afterVip * (Number(c.valor) / 100));
      } else {
        descuentoCuponUsd = Math.min(afterVip, round2(Number(c.valor)));
      }
      cuponMensaje = `Cupón ${c.codigo} aplicado correctamente.`;
    }
  }

  const afterDiscounts = Math.max(0, round2(afterVip - descuentoCuponUsd));
  const envioUsd =
    params.items.length === 0
      ? 0
      : params.isVipActive || afterDiscounts >= FREE_SHIPPING_THRESHOLD_USD
        ? 0
        : STANDARD_SHIPPING_USD;

  const totalUsd = round2(afterDiscounts + envioUsd);

  return {
    subtotalUsd,
    descuentoVipUsd,
    descuentoCuponUsd,
    envioUsd,
    totalUsd,
    cuponValido,
    cuponMensaje,
  };
}

export function validateLuhn(rawNumber: string): boolean {
  const digits = rawNumber.replace(/\D/g, "");
  if (digits.length < 13 || digits.length > 19) return false;
  let sum = 0;
  let shouldDouble = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = Number(digits[i]);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
}

export function generateOrderCode(): string {
  const now = new Date();
  const y = now.getFullYear();
  const rnd = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `KX-${y}-${rnd}`;
}
