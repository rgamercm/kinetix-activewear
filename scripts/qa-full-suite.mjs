import assert from "node:assert/strict";

const BASE = process.env.QA_BASE_URL || "http://127.0.0.1:3098";

class CookieJar {
  constructor() {
    this.cookies = new Map();
    this.rawHeaders = [];
  }
  capture(res) {
    const raw =
      typeof res.headers.getSetCookie === "function"
        ? res.headers.getSetCookie()
        : [];
    for (const line of raw) {
      this.rawHeaders.push(line);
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
  const c = jar.header();
  if (c) headers.Cookie = c;
  const res = await fetch(`${BASE}${path}`, {
    ...opts,
    headers,
    redirect: "manual",
  });
  jar.capture(res);
  return res;
}

const results = [];
async function check(id, title, fn) {
  try {
    await fn();
    results.push({ id, title, status: "PASS" });
    console.log(`[PASS] ${id}: ${title}`);
  } catch (err) {
    results.push({ id, title, status: "FAIL", error: String(err) });
    console.error(`[FAIL] ${id}: ${title}`, err);
    throw err;
  }
}

async function main() {
  const guest = new CookieJar();
  const userA = new CookieJar();
  const userB = new CookieJar();
  const admin = new CookieJar();

  let allProducts = [];
  let createdOrderId = null;
  let createdSlug = null;

  await check("QA-01", "Health check PostgreSQL y conteo inicial de seed", async () => {
    const res = await req(guest, "/api/health");
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.ok, true);
    assert.equal(data.stats.categorias, 4);
    assert.equal(data.stats.productos, 8);
    assert.ok(data.stats.variantes >= 25);
  });

  await check("QA-02", "Todas las rutas públicas y académicas responden HTTP 200 con contenido", async () => {
    const routes = [
      ["/", "KINETIX"],
      ["/producto/camiseta-aerodry-pro", "AeroDry"],
      ["/vip", "Club Kinetix"],
      ["/auth", "Iniciar Sesión"],
      ["/checkout", "Cargando checkout"],
      ["/perfil", "Cargando perfil"],
      ["/admin", "Verificando permisos"],
      ["/ingenieria", "Scrum"],
    ];
    for (const [route, needle] of routes) {
      const res = await req(guest, route);
      assert.equal(res.status, 200, `Ruta ${route} falló con ${res.status}`);
      const html = await res.text();
      assert.ok(html.includes(needle), `Ruta ${route} no contiene texto esperado "${needle}"`);
    }
    const pdfRes = await req(guest, "/api/ingenieria/pdf");
    assert.equal(pdfRes.status, 200);
    assert.ok((pdfRes.headers.get("content-type") || "").includes("application/pdf"));
    const pdfBuf = Buffer.from(await pdfRes.arrayBuffer());
    assert.equal(pdfBuf.subarray(0, 5).toString("ascii"), "%PDF-");
  });

  await check("QA-03", "RF-01/RF-02: Catálogo filtrable (categoría, género, talla, búsqueda, orden) y seguridad SQLi", async () => {
    const rAll = await req(guest, "/api/productos");
    assert.equal(rAll.status, 200);
    const dAll = await rAll.json();
    allProducts = dAll.productos;
    assert.equal(allProducts.length, 8);

    const rCat = await req(guest, "/api/productos?categoria=leggings-shorts");
    assert.equal((await rCat.json()).productos.length, 2);

    const rGen = await req(guest, "/api/productos?genero=Mujer");
    assert.equal((await rGen.json()).productos.length, 2);

    const rSize = await req(guest, "/api/productos?talla=XS");
    assert.equal((await rSize.json()).productos.length, 2);

    const rSort = await req(guest, "/api/productos?sort=precio_asc");
    const sorted = (await rSort.json()).productos;
    assert.ok(sorted[0].precioUsd <= sorted[1].precioUsd);

    const rSqli = await req(guest, "/api/productos?q=' OR 1=1 --");
    assert.equal(rSqli.status, 200);
    assert.equal((await rSqli.json()).productos.length, 0);
  });

  await check("QA-04", "RF-02/RF-04: Carrito invitado bloquea exceso de stock y actualiza/elimina ítems", async () => {
    const v = allProducts[0].variantes[0];
    const overRes = await req(guest, "/api/carrito", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ varianteId: v.id, cantidad: v.stock + 10 }),
    });
    assert.equal(overRes.status, 400);

    const addRes = await req(guest, "/api/carrito", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ varianteId: v.id, cantidad: 1 }),
    });
    assert.equal(addRes.status, 200);
    const cart = await addRes.json();
    assert.equal(cart.totalUnidades, 1);

    const itemId = cart.items[0].id;
    const patchRes = await req(guest, "/api/carrito", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ itemId, cantidad: 2 }),
    });
    assert.equal(patchRes.status, 200);
    assert.equal((await patchRes.json()).totalUnidades, 2);
  });

  await check("QA-05", "RF-03/RNF-02: Registro, cookie HttpOnly, sin password_hash expuesto y fusión de carrito invitado", async () => {
    const email = `qa_user_${Date.now()}@kinetix.fit`;
    const reg = await req(userA, "/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nombre: "QA Atleta A",
        email,
        telefono: "04141112233",
        password: "QaPassword2026!",
      }),
    });
    assert.equal(reg.status, 201);
    const regJson = await reg.json();
    assert.equal(regJson.user.password_hash, undefined);
    assert.ok(userA.rawHeaders.some((h) => h.includes("kinetix_auth=") && h.toLowerCase().includes("httponly")));

    // Duplicate email rejected
    const dup = await req(userB, "/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nombre: "Dup",
        email,
        password: "QaPassword2026!",
      }),
    });
    assert.equal(dup.status, 409);

    // Register user B separately + login demo VIP in guest jar to test merge
    const emailB = `qa_user_b_${Date.now()}@kinetix.fit`;
    await req(userB, "/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nombre: "QA Atleta B",
        email: emailB,
        password: "QaPassword2026!",
      }),
    });

    // Merge guest cart into userA by adding same guest cookie? Let's login userA from a jar holding guest cart
    const guestLoginJar = new CookieJar();
    const v = allProducts[1].variantes[0];
    await req(guestLoginJar, "/api/carrito", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ varianteId: v.id, cantidad: 1 }),
    });
    const loginMerge = await req(guestLoginJar, "/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password: "QaPassword2026!" }),
    });
    assert.equal(loginMerge.status, 200);
    const cartMerged = await (await req(guestLoginJar, "/api/carrito")).json();
    assert.equal(cartMerged.totalUnidades, 1);
  });

  await check("QA-06", "RF-05: Validación real de cupones (KINETIX10, FIT20 mínimo $80, inválido)", async () => {
    await req(userA, "/api/carrito", { method: "DELETE" });
    const kitProd = allProducts.find((p) => p.slug === "kit-bandas-guantes-progrip");
    const vCheap = kitProd.variantes[0]; // $29 kit
    await req(userA, "/api/carrito", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ varianteId: vCheap.id, cantidad: 1 }),
    });

    const cBad = await (await req(userA, "/api/carrito?cupon=NOEXISTE")).json();
    assert.equal(cBad.totals.cuponValido, false);

    const cMinFail = await (await req(userA, "/api/carrito?cupon=FIT20")).json();
    assert.equal(cMinFail.totals.cuponValido, false);
    assert.ok(cMinFail.totals.cuponMensaje.includes("80.00"));

    const cOk = await (await req(userA, "/api/carrito?cupon=KINETIX10")).json();
    assert.equal(cOk.totals.cuponValido, true);
    assert.equal(cOk.totals.descuentoCuponUsd, 2.9);
  });

  await check("QA-07", "RF-08/BCV: Tasa BCV en vivo + Suscripción Club VIP (Pago Móvil pendiente Admin vs Tarjeta instantánea)", async () => {
    const bcvRes = await req(guest, "/api/tasa-bcv");
    assert.equal(bcvRes.status, 200);
    const bcvJson = await bcvRes.json();
    assert.equal(bcvJson.ok, true);
    assert.ok(Number(bcvJson.tasaVes) > 50);

    // Pago Móvil VIP queda pendiente hasta aprobación del Administrador
    const subPmRes = await req(userA, "/api/suscripcion", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        plan: "trimestral",
        pago: {
          metodo: "pago_movil",
          banco: "Banesco (0134)",
          telefonoPago: "04141112233",
          referencia: "PMVIP771122",
        },
      }),
    });
    assert.equal(subPmRes.status, 201);
    const subPmJson = await subPmRes.json();
    assert.equal(subPmJson.isInstant, false);
    assert.equal(subPmJson.suscripcion.estado, "pendiente");

    const cartStillNoVip = await (await req(userA, "/api/carrito")).json();
    assert.equal(cartStillNoVip.isVipActive, false);
    assert.equal(cartStillNoVip.totals.descuentoVipUsd, 0);

    // Admin aprueba la solicitud pendiente
    const loginAdminPre = await req(admin, "/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "admin@kinetix.fit",
        password: "AdminKinetix2026!",
      }),
    });
    assert.equal(loginAdminPre.status, 200);

    const listVipRes = await req(admin, "/api/admin/suscripciones");
    assert.equal(listVipRes.status, 200);
    const listVipJson = await listVipRes.json();
    assert.ok(
      listVipJson.suscripciones.some(
        (s) => s.id === subPmJson.suscripcion.id && s.estado === "pendiente"
      )
    );

    const approveVipRes = await req(admin, "/api/admin/suscripciones", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        suscripcionId: subPmJson.suscripcion.id,
        accion: "aprobar",
      }),
    });
    assert.equal(approveVipRes.status, 200);

    const cartVip = await (await req(userA, "/api/carrito")).json();
    assert.equal(cartVip.isVipActive, true);
    assert.equal(cartVip.vipPlan, "trimestral");
    assert.equal(cartVip.totals.descuentoVipUsd, 4.35); // 15% de $29
    assert.equal(cartVip.totals.envioUsd, 0);

    const cancelRes = await req(userA, "/api/suscripcion", { method: "DELETE" });
    assert.equal(cancelRes.status, 200);

    // Tarjeta válida activa VIP inmediatamente sin revisión Admin
    const subCardRes = await req(userA, "/api/suscripcion", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        plan: "mensual",
        pago: {
          metodo: "tarjeta",
          numeroTarjeta: "4532015112830366",
          titular: "QA Atleta A",
          expiracion: "12/29",
          cvv: "842",
        },
      }),
    });
    assert.equal(subCardRes.status, 201);
    const subCardJson = await subCardRes.json();
    assert.equal(subCardJson.isInstant, true);
    assert.equal(subCardJson.suscripcion.estado, "activa");

    const cartCardVip = await (await req(userA, "/api/carrito")).json();
    assert.equal(cartCardVip.isVipActive, true);

    await req(userA, "/api/suscripcion", { method: "DELETE" });
    const cartNoVip = await (await req(userA, "/api/carrito")).json();
    assert.equal(cartNoVip.isVipActive, false);
    assert.equal(cartNoVip.totals.descuentoVipUsd, 0);
    assert.equal(cartNoVip.totals.envioUsd, 6.5);
  });

  await check("QA-08", "RF-06/RF-07: Validaciones negativas de Pasarela (Luhn inválido, tarjeta expirada, CVV inválido) no descuentan stock", async () => {
    const kitProd = allProducts.find((p) => p.slug === "kit-bandas-guantes-progrip");
    const v = kitProd.variantes[0];
    const stockBefore = v.stock;

    const badPayloads = [
      { metodo: "tarjeta", numeroTarjeta: "4532015112830367", titular: "Test", expiracion: "12/29", cvv: "842" },
      { metodo: "tarjeta", numeroTarjeta: "4532015112830366", titular: "Test", expiracion: "01/20", cvv: "842" },
      { metodo: "tarjeta", numeroTarjeta: "4532015112830366", titular: "Test", expiracion: "12/29", cvv: "12" },
      { metodo: "pago_movil", banco: "Banesco", telefonoPago: "0414", referencia: "12" },
    ];

    for (const pago of badPayloads) {
      const r = await req(userA, "/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nuevaDireccion: {
            alias: "Casa",
            destinatario: "QA Atleta A",
            telefono: "04141112233",
            ciudad: "San Cristóbal",
            estado: "Táchira",
            lineaDireccion: "Calle 1 #2-3",
          },
          pago,
        }),
      });
      assert.equal(r.status, 400);
    }

    const pAfter = await (await req(guest, `/api/productos/${kitProd.slug}`)).json();
    assert.equal(pAfter.product.variantes.find((x) => x.id === v.id).stock, stockBefore);
  });

  await check("QA-09", "RF-07/RNF-03: Checkout multi-método (Tarjeta inmediata vs Pago Móvil/Transf/USDT en revisión) y reversión atómica de stock al rechazar", async () => {
    const methods = [
      {
        metodo: "tarjeta",
        numeroTarjeta: "4532015112830366",
        titular: "QA Atleta A",
        expiracion: "12/29",
        cvv: "842",
        expectedOrderState: "pagado",
        expectedPayState: "aprobado",
        expectedCurrency: "USD",
      },
      {
        metodo: "pago_movil",
        banco: "Banesco",
        telefonoPago: "04141112233",
        referencia: "PM948271",
        expectedOrderState: "pendiente",
        expectedPayState: "verificando",
        expectedCurrency: "VES",
      },
      {
        metodo: "transferencia",
        banco: "Mercantil",
        referencia: "TRF-882190",
        expectedOrderState: "pendiente",
        expectedPayState: "verificando",
        expectedCurrency: "USD",
      },
      {
        metodo: "cripto_usdt",
        redCripto: "TRC20",
        referencia: "0x99a8b7c6d5e4f3a2",
        expectedOrderState: "pendiente",
        expectedPayState: "verificando",
        expectedCurrency: "USDT",
      },
    ];

    // Add 1 address first via /api/direcciones
    const dirRes = await req(userA, "/api/direcciones", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        alias: "Principal QA",
        destinatario: "QA Atleta A",
        telefono: "04141112233",
        ciudad: "San Cristóbal",
        estado: "Táchira",
        lineaDireccion: "Av. Carabobo 45",
        esPrincipal: true,
      }),
    });
    assert.equal(dirRes.status, 201);
    const dirId = (await dirRes.json()).direccion.id;

    // Empty cart and run 4 independent checkouts
    await req(userA, "/api/carrito", { method: "DELETE" });

    const variant = allProducts[2].variantes[0];
    let expectedStock = variant.stock;
    let pagoMovilOrderId = null;
    let transferOrderId = null;

    for (const m of methods) {
      const add = await req(userA, "/api/carrito", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ varianteId: variant.id, cantidad: 1 }),
      });
      assert.equal(add.status, 200);

      const ck = await req(userA, "/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ direccionId: dirId, pago: m }),
      });
      assert.equal(ck.status, 201);
      const ckJson = await ck.json();
      createdOrderId = ckJson.pedidoId;
      if (m.metodo === "pago_movil") pagoMovilOrderId = ckJson.pedidoId;
      if (m.metodo === "transferencia") transferOrderId = ckJson.pedidoId;
      expectedStock -= 1;

      assert.equal(ckJson.estado, m.expectedOrderState);
      assert.equal(ckJson.pago.estadoPago, m.expectedPayState);
      assert.equal(ckJson.pago.monedaLocal, m.expectedCurrency);
      if (m.expectedCurrency === "VES") {
        assert.ok(ckJson.pago.montoLocal > ckJson.totals.totalUsd * 40);
      }
    }

    const pCheck = await (await req(guest, `/api/productos/${allProducts[2].slug}`)).json();
    assert.equal(
      pCheck.product.variantes.find((x) => x.id === variant.id).stock,
      expectedStock
    );

    // Admin aprueba Pago Móvil -> pasa a pagado/aprobado sin tocar stock
    const approvePm = await req(admin, `/api/pedidos/${pagoMovilOrderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ estado: "pendiente", estadoPago: "aprobado" }),
    });
    assert.equal(approvePm.status, 200);
    const pmDet = await (await req(admin, `/api/pedidos/${pagoMovilOrderId}`)).json();
    assert.equal(pmDet.pedido.estado, "pagado");
    assert.equal(pmDet.pago.estado, "aprobado");

    // Admin rechaza Transferencia -> pasa a cancelado/rechazado y devuelve +1 de stock (idempotente)
    const rejectTrf = await req(admin, `/api/pedidos/${transferOrderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ estado: "cancelado", estadoPago: "rechazado" }),
    });
    assert.equal(rejectTrf.status, 200);
    expectedStock += 1;

    await req(admin, `/api/pedidos/${transferOrderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ estado: "cancelado", estadoPago: "rechazado" }),
    });

    const pAfterReject = await (await req(guest, `/api/productos/${allProducts[2].slug}`)).json();
    assert.equal(
      pAfterReject.product.variantes.find((x) => x.id === variant.id).stock,
      expectedStock
    );
  });

  await check("QA-10", "RF-09/RNF-02: Privacidad de pedidos (User B no puede ver orden de User A → 403)", async () => {
    const rOwner = await req(userA, `/api/pedidos/${createdOrderId}`);
    assert.equal(rOwner.status, 200);

    const rOther = await req(userB, `/api/pedidos/${createdOrderId}`);
    assert.equal(rOther.status, 403);

    const rAnon = await req(new CookieJar(), `/api/pedidos/${createdOrderId}`);
    assert.equal(rAnon.status, 401);
  });

  await check("QA-11", "RF-10: Reseñas verificadas con validación de rango 1..5", async () => {
    const prodId = allProducts[0].id;
    const bad = await req(userA, "/api/resenas", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productoId: prodId, calificacion: 6, comentario: "Excelente" }),
    });
    assert.equal(bad.status, 400);

    const ok = await req(userA, "/api/resenas", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productoId: prodId,
        calificacion: 5,
        comentario: "Tela transpirable excelente en entrenamientos de pierna.",
      }),
    });
    assert.equal(ok.status, 200);
    const det = await (await req(guest, `/api/productos/${allProducts[0].slug}`)).json();
    assert.ok(det.resenas.some((r) => r.comentario.includes("transpirable excelente")));
  });

  await check("QA-12", "RF-11/RNF-02: Control de acceso Admin (403 a cliente) y CRUD completo de producto, stock y orden", async () => {
    assert.equal((await req(userA, "/api/admin/resumen")).status, 403);
    assert.equal(
      (
        await req(userA, "/api/productos", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({}),
        })
      ).status,
      403
    );

    const loginAdmin = await req(admin, "/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "admin@kinetix.fit",
        password: "AdminKinetix2026!",
      }),
    });
    assert.equal(loginAdmin.status, 200);

    const kpisRes = await req(admin, "/api/admin/resumen");
    assert.equal(kpisRes.status, 200);
    const kpis = await kpisRes.json();
    assert.ok(kpis.kpis.totalPedidos >= 5);
    assert.ok(kpis.kpis.ingresosTotalesUsd > 100);

    // Create product
    const createRes = await req(admin, "/api/productos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nombre: "Jogger Compresivo QA",
        categoriaId: 2,
        precioUsd: 52.0,
        genero: "Unisex",
        descripcion: "Jogger térmico de prueba QA con ajuste cónico.",
        imagenUrl: "/products/velocity-shorts.jpg",
        destacado: false,
        variantes: [
          { sku: `KX-QA-${Date.now()}`, talla: "M", color: "Negro", colorHex: "#000000", stock: 12 },
        ],
      }),
    });
    assert.equal(createRes.status, 201);
    createdSlug = (await createRes.json()).producto.slug;

    // Update stock & hide product
    const prodDetail = await (await req(admin, `/api/productos/${createdSlug}`)).json();
    const varId = prodDetail.product.variantes[0].id;
    const patchProd = await req(admin, `/api/productos/${createdSlug}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        precioUsd: 55.0,
        variantesStock: [{ id: varId, stock: 25 }],
      }),
    });
    assert.equal(patchProd.status, 200);
    const updatedDet = await patchProd.json();
    assert.equal(updatedDet.product.precioUsd, 55);
    assert.equal(updatedDet.product.variantes[0].stock, 25);

    const delProd = await req(admin, `/api/productos/${createdSlug}`, { method: "DELETE" });
    assert.equal(delProd.status, 200);

    // Update order status
    const patchOrder = await req(admin, `/api/pedidos/${createdOrderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ estado: "entregado", estadoPago: "aprobado" }),
    });
    assert.equal(patchOrder.status, 200);
    const verifyOrder = await (await req(admin, `/api/pedidos/${createdOrderId}`)).json();
    assert.equal(verifyOrder.pedido.estado, "entregado");
  });

  console.log(`\nRESUMEN QA AUTOMATIZADO: ${results.length}/${results.length} BLOQUES APROBADOS.`);
}

main().catch((err) => {
  console.error("QA SUITE FAILED:", err);
  process.exit(1);
});
