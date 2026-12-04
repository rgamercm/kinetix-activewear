import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateTotals,
  validateLuhn,
  generateOrderCode,
  DEFAULT_REF_RATE_VES,
} from "../src/lib/pricing";
import {
  hashPassword,
  verifyPassword,
  signSessionToken,
  verifySessionToken,
} from "../src/lib/crypto-auth";
import { buildOfficialReportPdf } from "../src/lib/pdf-report";
import { getOfficialBcvRate } from "../src/lib/bcv";
import { validatePaymentInput } from "../src/lib/payment-validation";

test("Pricing: calcula subtotal, envío estándar y gratis >= $75", () => {
  const std = calculateTotals({
    items: [{ precioUsd: 38, cantidad: 1 }],
    isVipActive: false,
  });
  assert.equal(std.subtotalUsd, 38);
  assert.equal(std.descuentoVipUsd, 0);
  assert.equal(std.envioUsd, 6.5);
  assert.equal(std.totalUsd, 44.5);

  const freeShip = calculateTotals({
    items: [{ precioUsd: 40, cantidad: 2 }],
    isVipActive: false,
  });
  assert.equal(freeShip.subtotalUsd, 80);
  assert.equal(freeShip.envioUsd, 0);
  assert.equal(freeShip.totalUsd, 80);
});

test("Pricing: aplica 15% VIP y envío gratis + cupón porcentual sobre saldo post-VIP", () => {
  const res = calculateTotals({
    items: [{ precioUsd: 100, cantidad: 1 }],
    isVipActive: true,
    couponCodeInput: "KINETIX10",
    coupon: {
      codigo: "KINETIX10",
      tipo: "porcentaje",
      valor: 10,
      minimo_usd: 25,
      activo: true,
      expira_en: new Date(Date.now() + 86400000).toISOString(),
    },
  });
  assert.equal(res.subtotalUsd, 100);
  assert.equal(res.descuentoVipUsd, 15);
  assert.equal(res.descuentoCuponUsd, 8.5);
  assert.equal(res.envioUsd, 0);
  assert.equal(res.totalUsd, 76.5);
  assert.equal(res.cuponValido, true);
});

test("Pricing: valida algoritmo de Luhn y genera códigos de orden", () => {
  assert.equal(validateLuhn("4532 0151 1283 0366"), true);
  assert.equal(validateLuhn("4532 0151 1283 0367"), false);
  assert.match(generateOrderCode(), /^KX-\d{4}-[0-9A-F]{6}$/);
});

test("Auth: hashing scrypt y firma JWT HS256 resisten alteración", () => {
  const hash = hashPassword("Kinetix2026!");
  assert.equal(verifyPassword("Kinetix2026!", hash), true);
  assert.equal(verifyPassword("otraClave", hash), false);

  const token = signSessionToken({
    userId: 1,
    email: "demo@kinetix.fit",
    nombre: "Demo",
    rol: "cliente",
  });
  const verified = verifySessionToken(token);
  assert.ok(verified);
  assert.equal(verified.userId, 1);
  assert.equal(verified.rol, "cliente");

  const tampered = token.slice(0, -2) + "XX";
  assert.equal(verifySessionToken(tampered), null);
});

test("PDF Report: genera documento PDF oficial válido y multipágina desde datos actuales", () => {
  const bytes = buildOfficialReportPdf({
    engineName: "PostgreSQL Cloud (pg / Neon-Supabase)",
    productos: 8,
    variantes: 35,
    categorias: 4,
    pedidos: 1,
    usuarios: 2,
    vipsActivos: 1,
    generatedAtIso: new Date().toISOString(),
    commitSha: "abcdef1234567",
  });
  assert.ok(bytes instanceof Uint8Array);
  assert.ok(bytes.byteLength > 10000);
  const header = Buffer.from(bytes.slice(0, 5)).toString("ascii");
  assert.equal(header, "%PDF-");
});

test("BCV y Pasarela: tasa BCV fallback y aprobación inmediata (Tarjeta) vs revisión Admin", async () => {
  process.env.KINETIX_OFFLINE_BCV = "1";
  const bcv = await getOfficialBcvRate();
  assert.equal(bcv.tasaVes, DEFAULT_REF_RATE_VES);

  const card = validatePaymentInput(
    {
      metodo: "tarjeta",
      numeroTarjeta: "4532015112830366",
      titular: "Ana Atleta",
      expiracion: "12/29",
      cvv: "842",
    },
    100,
    bcv.tasaVes
  );
  assert.equal(card.ok, true);
  if (card.ok) {
    assert.equal(card.data.estadoPago, "aprobado");
    assert.equal(card.data.monedaLocal, "USD");
  }

  const pm = validatePaymentInput(
    {
      metodo: "pago_movil",
      banco: "Banesco (0134)",
      telefonoPago: "04141112233",
      referencia: "PM908877",
    },
    50,
    935.48
  );
  assert.equal(pm.ok, true);
  if (pm.ok) {
    assert.equal(pm.data.estadoPago, "verificando");
    assert.equal(pm.data.monedaLocal, "VES");
    assert.equal(pm.data.montoLocal, 46774);
    assert.equal(pm.data.comprobanteJson.tasaBcv, 935.48);
  }

  const usdt = validatePaymentInput(
    {
      metodo: "cripto_usdt",
      redCripto: "TRC20",
      referencia: "0x99a8b7c6d5e4",
    },
    25,
    935.48
  );
  assert.equal(usdt.ok, true);
  if (usdt.ok) {
    assert.equal(usdt.data.estadoPago, "verificando");
    assert.equal(usdt.data.monedaLocal, "USDT");
  }
});
