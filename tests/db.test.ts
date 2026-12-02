import test from "node:test";
import assert from "node:assert/strict";

process.env.KINETIX_DB_PATH = ":memory:";

import { query, queryOne, resetTestDatabase } from "../src/lib/db";
import { getProductsCatalog, getCategories, getActiveVipSubscription } from "../src/lib/domain";

test("PostgreSQL Schema + Seed: crea 13 tablas y carga datos maestros de Kinetix", async () => {
  await resetTestDatabase();

  const tables = await query<{ tablename: string }>(
    `SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename`
  );
  const names = tables.map((t) => t.tablename);
  assert.equal(names.length, 13);
  for (const expected of [
    "usuarios",
    "direcciones",
    "categorias",
    "productos",
    "variantes_sku",
    "suscripciones_vip",
    "cupones",
    "carritos",
    "carrito_items",
    "pedidos",
    "pedido_items",
    "pagos",
    "resenas",
  ]) {
    assert.ok(names.includes(expected), `Falta tabla ${expected}`);
  }

  const cats = await getCategories();
  assert.equal(cats.length, 4);

  const products = await getProductsCatalog();
  assert.equal(products.length, 8);
  assert.ok(products.every((p) => p.variantes.length >= 2));

  const client = await queryOne<{ id: number }>(
    "SELECT id FROM usuarios WHERE email = 'cliente@kinetix.fit'"
  );
  assert.ok(client);
  const vip = await getActiveVipSubscription(client.id);
  assert.ok(vip);
  assert.equal(vip.descuento_pct, 15);
});
