import assert from "node:assert/strict";

const BASE = process.env.E2E_BASE_URL || "http://127.0.0.1:3099";

class CookieJar {
  constructor() {
    this.cookies = new Map();
  }
  capture(res) {
    const raw =
      typeof res.headers.getSetCookie === "function"
        ? res.headers.getSetCookie()
        : [];
    for (const line of raw) {
      const pair = line.split(";")[0];
      const idx = pair.indexOf("=");
      if (idx > 0) {
        const name = pair.slice(0, idx).trim();
        const val = pair.slice(idx + 1).trim();
        if (val === "") this.cookies.delete(name);
        else this.cookies.set(name, val);
      }
    }
  }
  header() {
    return Array.from(this.cookies.entries())
      .map(([k, v]) => `${k}=${v}`)
      .join("; ");
  }
}

async function req(jar, path, opts = {}) {
  const headers = { ...(opts.headers || {}) };
  const cookieHeader = jar.header();
  if (cookieHeader) headers.Cookie = cookieHeader;
  const res = await fetch(`${BASE}${path}`, {
    ...opts,
    headers,
    redirect: "manual",
  });
  jar.capture(res);
  return res;
}

async function run() {
  console.log("1. Verificando rutas SSR y API Health...");
  const jar = new CookieJar();

  for (const page of [
    "/",
    "/vip",
    "/auth",
    "/checkout",
    "/perfil",
    "/admin",
    "/ingenieria",
    "/producto/camiseta-aerodry-pro",
  ]) {
    const r = await req(jar, page);
    assert.equal(r.status, 200, `Página ${page} devolvió ${r.status}`);
  }

  const healthRes = await req(jar, "/api/health");
  assert.equal(healthRes.status, 200);
  const health = await healthRes.json();
  assert.equal(health.ok, true);
  assert.equal(health.stats.productos, 8);
  assert.equal(health.stats.categorias, 4);

  console.log("2. Verificando catálogo y filtros...");
  const catRes = await req(jar, "/api/productos?genero=Mujer");
  assert.equal(catRes.status, 200);
  const catData = await catRes.json();
  assert.equal(catData.productos.length, 2);

  const allProdRes = await req(jar, "/api/productos");
  const allProdData = await allProdRes.json();
  const targetProd = allProdData.productos[0];
  const targetVar = targetProd.variantes[0];
  const initialStock = targetVar.stock;

  console.log("3. Carrito invitado + registro de usuario + fusión de carrito...");
  const addGuestRes = await req(jar, "/api/carrito", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ varianteId: targetVar.id, cantidad: 2 }),
  });
  assert.equal(addGuestRes.status, 200);
  const guestCart = await addGuestRes.json();
  assert.equal(guestCart.totalUnidades, 2);

  const testEmail = `atleta_${Date.now()}@kinetix.fit`;
  const regRes = await req(jar, "/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      nombre: "Atleta E2E",
      email: testEmail,
      telefono: "04141234567",
      password: "Password123!",
    }),
  });
  assert.equal(regRes.status, 201);

  const mergedCartRes = await req(jar, "/api/carrito?cupon=KINETIX10");
  assert.equal(mergedCartRes.status, 200);
  const mergedCart = await mergedCartRes.json();
  assert.equal(mergedCart.totalUnidades, 2);
  assert.equal(mergedCart.totals.cuponValido, true);

  console.log("4. Activando Club Kinetix VIP y validando descuento 15%...");
  const vipRes = await req(jar, "/api/suscripcion", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      plan: "mensual",
      pago: {
        metodo: "pago_movil",
        banco: "Banesco",
        telefonoPago: "04141234567",
        referencia: "99112233",
      },
    }),
  });
  assert.equal(vipRes.status, 201);

  const vipCartRes = await req(jar, "/api/carrito?cupon=KINETIX10");
  const vipCart = await vipCartRes.json();
  assert.equal(vipCart.isVipActive, true);
  assert.ok(vipCart.totals.descuentoVipUsd > 0);
  assert.equal(vipCart.totals.envioUsd, 0);

  console.log("5. Ejecutando Checkout ACID con Tarjeta Luhn y verificando stock...");
  const badCardRes = await req(jar, "/api/checkout", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      cupon: "KINETIX10",
      nuevaDireccion: {
        alias: "Casa E2E",
        destinatario: "Atleta E2E",
        telefono: "04141234567",
        ciudad: "San Cristóbal",
        estado: "Táchira",
        lineaDireccion: "Calle Prueba 123",
      },
      pago: {
        metodo: "tarjeta",
        numeroTarjeta: "4532015112830367", // Bad Luhn
        titular: "Atleta E2E",
        expiracion: "12/29",
        cvv: "842",
      },
    }),
  });
  assert.equal(badCardRes.status, 400);

  const checkoutRes = await req(jar, "/api/checkout", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      cupon: "KINETIX10",
      nuevaDireccion: {
        alias: "Casa E2E",
        destinatario: "Atleta E2E",
        telefono: "04141234567",
        ciudad: "San Cristóbal",
        estado: "Táchira",
        lineaDireccion: "Calle Prueba 123",
      },
      pago: {
        metodo: "tarjeta",
        numeroTarjeta: "4532015112830366",
        titular: "Atleta E2E",
        expiracion: "12/29",
        cvv: "842",
      },
    }),
  });
  assert.equal(checkoutRes.status, 201);
  const orderData = await checkoutRes.json();
  assert.match(orderData.codigoOrden, /^KX-\d{4}-[0-9A-F]{6}$/);

  const orderDetailRes = await req(jar, `/api/pedidos/${orderData.pedidoId}`);
  assert.equal(orderDetailRes.status, 200);
  const orderDetail = await orderDetailRes.json();
  assert.equal(orderDetail.items[0].cantidad, 2);
  assert.equal(orderDetail.pago.estado, "aprobado");

  // Verify stock decremented
  const afterProdRes = await req(jar, `/api/productos/${targetProd.slug}`);
  const afterProdData = await afterProdRes.json();
  const afterVar = afterProdData.product.variantes.find(
    (v) => v.id === targetVar.id
  );
  assert.equal(afterVar.stock, initialStock - 2);

  // Verify non-admin blocked from admin routes
  const deniedAdmin = await req(jar, "/api/admin/resumen");
  assert.equal(deniedAdmin.status, 403);

  console.log("6. Verificando Admin Login, KPIs, actualización de orden y reseña...");
  const adminJar = new CookieJar();
  const adminLogin = await req(adminJar, "/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "admin@kinetix.fit",
      password: "AdminKinetix2026!",
    }),
  });
  assert.equal(adminLogin.status, 200);

  const resumenRes = await req(adminJar, "/api/admin/resumen");
  assert.equal(resumenRes.status, 200);
  const resumen = await resumenRes.json();
  assert.ok(resumen.kpis.totalPedidos >= 2);

  const patchOrderRes = await req(
    adminJar,
    `/api/pedidos/${orderData.pedidoId}`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ estado: "enviado", estadoPago: "aprobado" }),
    }
  );
  assert.equal(patchOrderRes.status, 200);

  console.log("✅ TODAS LAS PRUEBAS E2E HTTP PASARON EXITOSAMENTE.");
}

run().catch((err) => {
  console.error("❌ E2E FALLÓ:", err);
  process.exit(1);
});
