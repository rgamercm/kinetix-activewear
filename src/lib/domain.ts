import {
  query,
  queryOne,
  transaction,
} from "./db";
import {
  calculateTotals,
  type CouponRecord,
  type TotalsResult,
} from "./pricing";
import type { QueryExecutor } from "./seed";

export interface VariantDTO {
  id: number;
  productoId: number;
  sku: string;
  talla: string;
  color: string;
  colorHex: string;
  stock: number;
}

export interface ProductDTO {
  id: number;
  categoriaId: number;
  categoriaNombre: string;
  categoriaSlug: string;
  nombre: string;
  slug: string;
  descripcion: string;
  especificaciones: Record<string, string>;
  precioUsd: number;
  genero: string;
  imagenUrl: string;
  destacado: boolean;
  activo: boolean;
  ratingPromedio: number;
  totalResenas: number;
  stockTotal: number;
  variantes: VariantDTO[];
}

export interface CartItemDTO {
  id: number;
  varianteId: number;
  productoId: number;
  productoNombre: string;
  productoSlug: string;
  imagenUrl: string;
  sku: string;
  talla: string;
  color: string;
  colorHex: string;
  precioUsd: number;
  cantidad: number;
  stockDisponible: number;
  subtotalUsd: number;
}

export interface CartSummaryDTO {
  carritoId: number;
  items: CartItemDTO[];
  totalUnidades: number;
  isVipActive: boolean;
  vipPlan: string | null;
  totals: TotalsResult;
}

export async function getActiveVipSubscription(
  userId: number | null | undefined,
  executor?: QueryExecutor
) {
  if (!userId) return null;
  const runOne = executor ? executor.queryOne.bind(executor) : queryOne;
  return runOne<{
    id: number;
    plan: string;
    precio_usd: string | number;
    descuento_pct: number;
    envio_gratis: boolean;
    estado: string;
    metodo_pago: string;
    referencia_pago: string;
    fecha_inicio: string;
    fecha_fin: string;
  }>(
    `SELECT id, plan, precio_usd, descuento_pct, envio_gratis, estado, metodo_pago, referencia_pago, fecha_inicio, fecha_fin
     FROM suscripciones_vip
     WHERE usuario_id = $1 AND estado = 'activa' AND fecha_fin > NOW()
     ORDER BY fecha_fin DESC
     LIMIT 1`,
    [userId]
  );
}

export async function getPendingVipSubscription(
  userId: number | null | undefined,
  executor?: QueryExecutor
) {
  if (!userId) return null;
  const runOne = executor ? executor.queryOne.bind(executor) : queryOne;
  return runOne<{
    id: number;
    plan: string;
    precio_usd: string | number;
    estado: string;
    metodo_pago: string;
    referencia_pago: string;
    banco: string | null;
    moneda_local: string;
    monto_local: string | number | null;
    tasa_bcv: string | number | null;
    fecha_inicio: string;
  }>(
    `SELECT id, plan, precio_usd, estado, metodo_pago, referencia_pago, banco, moneda_local, monto_local, tasa_bcv, fecha_inicio
     FROM suscripciones_vip
     WHERE usuario_id = $1 AND estado = 'pendiente'
     ORDER BY id DESC
     LIMIT 1`,
    [userId]
  );
}

export async function getCategories() {
  return query<{
    id: number;
    nombre: string;
    slug: string;
    descripcion: string;
  }>("SELECT id, nombre, slug, descripcion FROM categorias ORDER BY id ASC");
}

export async function getProductsCatalog(filters: {
  categoria?: string;
  genero?: string;
  q?: string;
  talla?: string;
  sort?: string;
  includeInactive?: boolean;
} = {}): Promise<ProductDTO[]> {
  const conditions: string[] = [];
  const params: unknown[] = [];

  if (!filters.includeInactive) {
    conditions.push("p.activo = TRUE");
  }
  if (filters.categoria && filters.categoria !== "todas") {
    params.push(filters.categoria);
    conditions.push(`c.slug = $${params.length}`);
  }
  if (filters.genero && filters.genero !== "Todos") {
    params.push(filters.genero);
    conditions.push(`p.genero = $${params.length}`);
  }
  if (filters.q && filters.q.trim().length > 0) {
    params.push(`%${filters.q.trim()}%`);
    const idx = params.length;
    conditions.push(`(p.nombre ILIKE $${idx} OR p.descripcion ILIKE $${idx})`);
  }

  const whereClause =
    conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  let orderBy = "ORDER BY p.destacado DESC, p.id ASC";
  if (filters.sort === "precio_asc") orderBy = "ORDER BY p.precio_usd ASC";
  else if (filters.sort === "precio_desc") orderBy = "ORDER BY p.precio_usd DESC";
  else if (filters.sort === "recientes") orderBy = "ORDER BY p.creado_en DESC";

  const products = await query<{
    id: number;
    categoria_id: number;
    categoria_nombre: string;
    categoria_slug: string;
    nombre: string;
    slug: string;
    descripcion: string;
    especificaciones: Record<string, string>;
    precio_usd: string | number;
    genero: string;
    imagen_url: string;
    destacado: boolean;
    activo: boolean;
  }>(
    `SELECT p.id, p.categoria_id, c.nombre AS categoria_nombre, c.slug AS categoria_slug,
            p.nombre, p.slug, p.descripcion, p.especificaciones, p.precio_usd,
            p.genero, p.imagen_url, p.destacado, p.activo
     FROM productos p
     JOIN categorias c ON c.id = p.categoria_id
     ${whereClause}
     ${orderBy}`,
    params
  );

  if (products.length === 0) return [];

  const productIds = products.map((p) => p.id);
  const placeholders = productIds.map((_, i) => `$${i + 1}`).join(",");

  const variantsRows = await query<{
    id: number;
    producto_id: number;
    sku: string;
    talla: string;
    color: string;
    color_hex: string;
    stock: number;
  }>(
    `SELECT id, producto_id, sku, talla, color, color_hex, stock
     FROM variantes_sku
     WHERE producto_id IN (${placeholders})
     ORDER BY id ASC`,
    productIds
  );

  const ratingRows = await query<{
    producto_id: number;
    promedio: string | number;
    total: string | number;
  }>(
    `SELECT producto_id, ROUND(AVG(calificacion)::numeric, 1) AS promedio, COUNT(*)::int AS total
     FROM resenas
     WHERE producto_id IN (${placeholders})
     GROUP BY producto_id`,
    productIds
  );

  const variantsByProduct = new Map<number, VariantDTO[]>();
  for (const v of variantsRows) {
    const list = variantsByProduct.get(v.producto_id) ?? [];
    list.push({
      id: v.id,
      productoId: v.producto_id,
      sku: v.sku,
      talla: v.talla,
      color: v.color,
      colorHex: v.color_hex,
      stock: Number(v.stock),
    });
    variantsByProduct.set(v.producto_id, list);
  }

  const ratingByProduct = new Map<number, { avg: number; count: number }>();
  for (const r of ratingRows) {
    ratingByProduct.set(r.producto_id, {
      avg: Number(r.promedio),
      count: Number(r.total),
    });
  }

  const mapped: ProductDTO[] = products.map((p) => {
    const variantes = variantsByProduct.get(p.id) ?? [];
    const r = ratingByProduct.get(p.id) ?? { avg: 5.0, count: 0 };
    return {
      id: p.id,
      categoriaId: p.categoria_id,
      categoriaNombre: p.categoria_nombre,
      categoriaSlug: p.categoria_slug,
      nombre: p.nombre,
      slug: p.slug,
      descripcion: p.descripcion,
      especificaciones:
        typeof p.especificaciones === "string"
          ? JSON.parse(p.especificaciones)
          : p.especificaciones ?? {},
      precioUsd: Number(p.precio_usd),
      genero: p.genero,
      imagenUrl: p.imagen_url,
      destacado: Boolean(p.destacado),
      activo: Boolean(p.activo),
      ratingPromedio: r.avg,
      totalResenas: r.count,
      stockTotal: variantes.reduce((sum, v) => sum + v.stock, 0),
      variantes,
    };
  });

  if (filters.talla && filters.talla !== "Todas") {
    return mapped.filter((p) =>
      p.variantes.some((v) => v.talla === filters.talla && v.stock > 0)
    );
  }

  return mapped;
}

export async function getProductBySlug(slug: string): Promise<{
  product: ProductDTO | null;
  resenas: Array<{
    id: number;
    usuarioNombre: string;
    calificacion: number;
    comentario: string;
    creadoEn: string;
  }>;
}> {
  const catalog = await getProductsCatalog({ includeInactive: true });
  const product = catalog.find((p) => p.slug === slug) ?? null;
  if (!product) return { product: null, resenas: [] };

  const resenas = await query<{
    id: number;
    usuario_nombre: string;
    calificacion: number;
    comentario: string;
    creado_en: string | Date;
  }>(
    `SELECT r.id, u.nombre AS usuario_nombre, r.calificacion, r.comentario, r.creado_en
     FROM resenas r
     JOIN usuarios u ON u.id = r.usuario_id
     WHERE r.producto_id = $1
     ORDER BY r.creado_en DESC`,
    [product.id]
  );

  return {
    product,
    resenas: resenas.map((r) => ({
      id: r.id,
      usuarioNombre: r.usuario_nombre,
      calificacion: Number(r.calificacion),
      comentario: r.comentario,
      creadoEn:
        typeof r.creado_en === "string"
          ? r.creado_en
          : new Date(r.creado_en).toISOString(),
    })),
  };
}

export async function getOrCreateCartId(params: {
  userId?: number | null;
  sessionToken?: string | null;
}): Promise<number> {
  if (params.userId) {
    const existing = await queryOne<{ id: number }>(
      "SELECT id FROM carritos WHERE usuario_id = $1",
      [params.userId]
    );
    if (existing) return existing.id;

    const created = await queryOne<{ id: number }>(
      "INSERT INTO carritos (usuario_id) VALUES ($1) RETURNING id",
      [params.userId]
    );
    return created!.id;
  }

  if (params.sessionToken) {
    const existing = await queryOne<{ id: number }>(
      "SELECT id FROM carritos WHERE session_token = $1",
      [params.sessionToken]
    );
    if (existing) return existing.id;

    const created = await queryOne<{ id: number }>(
      "INSERT INTO carritos (session_token) VALUES ($1) RETURNING id",
      [params.sessionToken]
    );
    return created!.id;
  }

  throw new Error("Se requiere usuario o sessionToken para el carrito.");
}

export async function mergeGuestCartIntoUser(
  sessionToken: string | null,
  userId: number
): Promise<void> {
  if (!sessionToken) return;

  await transaction(async (tx) => {
    const guestCart = await tx.queryOne<{ id: number }>(
      "SELECT id FROM carritos WHERE session_token = $1",
      [sessionToken]
    );
    if (!guestCart) return;

    let userCart = await tx.queryOne<{ id: number }>(
      "SELECT id FROM carritos WHERE usuario_id = $1",
      [userId]
    );
    if (!userCart) {
      userCart = await tx.queryOne<{ id: number }>(
        "INSERT INTO carritos (usuario_id) VALUES ($1) RETURNING id",
        [userId]
      );
    }
    if (!userCart) return;

    const guestItems = await tx.query<{
      variante_id: number;
      cantidad: number;
    }>(
      "SELECT variante_id, cantidad FROM carrito_items WHERE carrito_id = $1",
      [guestCart.id]
    );

    for (const item of guestItems) {
      const variant = await tx.queryOne<{ stock: number }>(
        "SELECT stock FROM variantes_sku WHERE id = $1",
        [item.variante_id]
      );
      if (!variant || variant.stock <= 0) continue;

      const existing = await tx.queryOne<{ id: number; cantidad: number }>(
        "SELECT id, cantidad FROM carrito_items WHERE carrito_id = $1 AND variante_id = $2",
        [userCart.id, item.variante_id]
      );
      const nextQty = Math.min(
        Number(variant.stock),
        (existing ? Number(existing.cantidad) : 0) + Number(item.cantidad)
      );
      if (existing) {
        await tx.execute(
          "UPDATE carrito_items SET cantidad = $1 WHERE id = $2",
          [nextQty, existing.id]
        );
      } else {
        await tx.execute(
          "INSERT INTO carrito_items (carrito_id, variante_id, cantidad) VALUES ($1, $2, $3)",
          [userCart.id, item.variante_id, nextQty]
        );
      }
    }

    await tx.execute("DELETE FROM carritos WHERE id = $1", [guestCart.id]);
  });
}

export async function buildCartSummary(params: {
  carritoId: number;
  userId?: number | null;
  couponCode?: string | null;
}): Promise<CartSummaryDTO> {
  const rows = await query<{
    id: number;
    variante_id: number;
    producto_id: number;
    producto_nombre: string;
    producto_slug: string;
    imagen_url: string;
    sku: string;
    talla: string;
    color: string;
    color_hex: string;
    precio_usd: string | number;
    cantidad: number;
    stock_disponible: number;
  }>(
    `SELECT ci.id, ci.variante_id, p.id AS producto_id, p.nombre AS producto_nombre,
            p.slug AS producto_slug, p.imagen_url, v.sku, v.talla, v.color, v.color_hex,
            p.precio_usd, ci.cantidad, v.stock AS stock_disponible
     FROM carrito_items ci
     JOIN variantes_sku v ON v.id = ci.variante_id
     JOIN productos p ON p.id = v.producto_id
     WHERE ci.carrito_id = $1
     ORDER BY ci.id ASC`,
    [params.carritoId]
  );

  const items: CartItemDTO[] = rows.map((r) => {
    const precioUsd = Number(r.precio_usd);
    const cantidad = Number(r.cantidad);
    return {
      id: r.id,
      varianteId: r.variante_id,
      productoId: r.producto_id,
      productoNombre: r.producto_nombre,
      productoSlug: r.producto_slug,
      imagenUrl: r.imagen_url,
      sku: r.sku,
      talla: r.talla,
      color: r.color,
      colorHex: r.color_hex,
      precioUsd,
      cantidad,
      stockDisponible: Number(r.stock_disponible),
      subtotalUsd: Math.round(precioUsd * cantidad * 100) / 100,
    };
  });

  const vip = await getActiveVipSubscription(params.userId);
  let couponRecord: CouponRecord | null = null;
  const trimmedCode = params.couponCode?.trim().toUpperCase() || null;

  if (trimmedCode) {
    const c = await queryOne<{
      codigo: string;
      tipo: "porcentaje" | "fijo";
      valor: string | number;
      minimo_usd: string | number;
      activo: boolean;
      expira_en: string | null;
    }>(
      `SELECT codigo, tipo, valor, minimo_usd, activo, expira_en
       FROM cupones WHERE UPPER(codigo) = $1`,
      [trimmedCode]
    );
    if (c) {
      couponRecord = {
        codigo: c.codigo,
        tipo: c.tipo,
        valor: Number(c.valor),
        minimo_usd: Number(c.minimo_usd),
        activo: Boolean(c.activo),
        expira_en: c.expira_en,
      };
    }
  }

  const totals = calculateTotals({
    items: items.map((i) => ({ precioUsd: i.precioUsd, cantidad: i.cantidad })),
    isVipActive: Boolean(vip),
    coupon: couponRecord,
    couponCodeInput: trimmedCode,
  });

  return {
    carritoId: params.carritoId,
    items,
    totalUnidades: items.reduce((acc, i) => acc + i.cantidad, 0),
    isVipActive: Boolean(vip),
    vipPlan: vip?.plan ?? null,
    totals,
  };
}
