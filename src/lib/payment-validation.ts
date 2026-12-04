import crypto from "node:crypto";
import { DEFAULT_REF_RATE_VES, round2, validateLuhn } from "./pricing";

export type PaymentMethod =
  | "tarjeta"
  | "pago_movil"
  | "transferencia"
  | "cripto_usdt";

export interface PaymentInput {
  metodo: PaymentMethod;
  numeroTarjeta?: string;
  titular?: string;
  expiracion?: string;
  cvv?: string;
  banco?: string;
  telefonoPago?: string;
  referencia?: string;
  redCripto?: string;
}

export interface ValidatedPayment {
  metodo: PaymentMethod;
  referencia: string;
  ultimos4: string | null;
  banco: string;
  estadoPago: "aprobado" | "verificando";
  monedaLocal: string;
  montoLocal: number;
  comprobanteJson: Record<string, unknown>;
}

export function validatePaymentInput(
  input: PaymentInput,
  totalUsd: number,
  bcvRateVes = DEFAULT_REF_RATE_VES
): { ok: true; data: ValidatedPayment } | { ok: false; error: string } {
  const metodo = input.metodo;
  const safeRate =
    Number.isFinite(bcvRateVes) && bcvRateVes > 10
      ? bcvRateVes
      : DEFAULT_REF_RATE_VES;

  if (metodo === "tarjeta") {
    const digits = String(input.numeroTarjeta ?? "").replace(/\D/g, "");
    const titular = String(input.titular ?? "").trim();
    const exp = String(input.expiracion ?? "").trim();
    const cvv = String(input.cvv ?? "").trim();

    if (!validateLuhn(digits)) {
      return {
        ok: false,
        error: "Número de tarjeta inválido (no supera validación Luhn).",
      };
    }
    if (titular.length < 3) {
      return { ok: false, error: "Ingresa el nombre del titular de la tarjeta." };
    }
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(exp)) {
      return { ok: false, error: "Fecha de expiración inválida (formato MM/AA)." };
    }
    const [mmStr, yyStr] = exp.split("/");
    const expDate = new Date(2000 + Number(yyStr), Number(mmStr), 0);
    if (expDate.getTime() < Date.now()) {
      return { ok: false, error: "La tarjeta ingresada está vencida." };
    }
    if (!/^\d{3,4}$/.test(cvv)) {
      return { ok: false, error: "CVV inválido (3 o 4 dígitos)." };
    }

    const ultimos4 = digits.slice(-4);
    const authCode = `AUTH-KX-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
    return {
      ok: true,
      data: {
        metodo,
        referencia: authCode,
        ultimos4,
        banco: digits.startsWith("4")
          ? "Visa Electrónica"
          : digits.startsWith("5")
            ? "Mastercard Débito/Crédito"
            : "Tarjeta Internacional",
        estadoPago: "aprobado",
        monedaLocal: "USD",
        montoLocal: round2(totalUsd),
        comprobanteJson: {
          titular,
          expiracion: exp,
          ultimos4,
          autorizacion: authCode,
          red: "Pasarela Kinetix Pay SSL",
        },
      },
    };
  }

  if (metodo === "pago_movil") {
    const banco = String(input.banco ?? "").trim();
    const tel = String(input.telefonoPago ?? "").replace(/\D/g, "");
    const ref = String(input.referencia ?? "").trim();
    if (banco.length < 3) {
      return { ok: false, error: "Selecciona el banco emisor del Pago Móvil." };
    }
    if (tel.length < 10) {
      return { ok: false, error: "Ingresa un teléfono Pago Móvil válido." };
    }
    if (!/^[A-Za-z0-9-]{6,20}$/.test(ref)) {
      return {
        ok: false,
        error: "Ingresa un número de referencia válido (6 a 20 caracteres).",
      };
    }

    const montoVes = round2(totalUsd * safeRate);
    return {
      ok: true,
      data: {
        metodo,
        referencia: ref.toUpperCase(),
        ultimos4: tel.slice(-4),
        banco,
        estadoPago: "verificando",
        monedaLocal: "VES",
        montoLocal: montoVes,
        comprobanteJson: {
          banco,
          telefonoEmisor: tel,
          referencia: ref.toUpperCase(),
          tasaBcv: safeRate,
          tasaReferencial: safeRate,
          montoVes,
        },
      },
    };
  }

  if (metodo === "transferencia") {
    const banco = String(input.banco ?? "").trim();
    const ref = String(input.referencia ?? "").trim();
    if (banco.length < 3) {
      return { ok: false, error: "Indica el banco de origen de la transferencia." };
    }
    if (ref.length < 6) {
      return {
        ok: false,
        error: "Referencia de transferencia inválida (mínimo 6 caracteres).",
      };
    }
    return {
      ok: true,
      data: {
        metodo,
        referencia: ref.toUpperCase(),
        ultimos4: null,
        banco,
        estadoPago: "verificando",
        monedaLocal: "USD",
        montoLocal: round2(totalUsd),
        comprobanteJson: {
          banco,
          referencia: ref.toUpperCase(),
          modalidad: "Transferencia Bancaria Directa",
        },
      },
    };
  }

  if (metodo === "cripto_usdt") {
    const red = String(input.redCripto ?? "TRC20").trim();
    const ref = String(input.referencia ?? "").trim();
    if (ref.length < 8) {
      return {
        ok: false,
        error: "Ingresa el TxID / Hash de la transacción USDT (mínimo 8 caracteres).",
      };
    }
    return {
      ok: true,
      data: {
        metodo,
        referencia: ref,
        ultimos4: null,
        banco: `Binance / USDT (${red})`,
        estadoPago: "verificando",
        monedaLocal: "USDT",
        montoLocal: round2(totalUsd),
        comprobanteJson: {
          red,
          txHash: ref,
          activo: "USDT",
        },
      },
    };
  }

  return { ok: false, error: "Método de pago no soportado." };
}
