import { NextRequest, NextResponse } from "next/server";
import { transaction } from "@/lib/db";
import { getCategories, getProductsCatalog } from "@/lib/domain";
import { jsonError, requireAdmin } from "@/lib/api-helpers";

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const includeInactive = sp.get("includeInactive") === "true";

    if (includeInactive) {
      const admin = await requireAdmin();
      if ("errorResponse" in admin) return admin.errorResponse;
    }

    const [categorias, productos] = await Promise.all([
      getCategories(),
      getProductsCatalog({
        categoria: sp.get("categoria") ?? undefined,
        genero: sp.get("genero") ?? undefined,
        q: sp.get("q") ?? undefined,
        talla: sp.get("talla") ?? undefined,
        sort: sp.get("sort") ?? undefined,
        includeInactive,
      }),
    ]);

    return NextResponse.json({ categorias, productos });
  } catch (err) {
    console.error("GET /api/productos error:", err);
    return jsonError("No se pudo obtener el catálogo de productos.", 500);
  }
}

export async function POST(req: NextRequest) {
  const admin = await requireAdmin();
  if ("errorResponse" in admin) return admin.errorResponse;

  try {
    const body = await req.json();
    const nombre = String(body.nombre ?? "").trim();
    const categoriaId = Number(body.categoriaId);
    const descripcion = String(body.descripcion ?? "").trim();
    const precioUsd = Number(body.precioUsd);
    const genero = String(body.genero ?? "Unisex");
    const imagenUrl = String(body.imagenUrl ?? "/products/aerodry-tee.jpg").trim();
    const destacado = Boolean(body.destacado);
    const especificaciones =
      typeof body.especificaciones === "object" && body.especificaciones !== null
        ? body.especificaciones
        : { material: "Tejido técnico Kinetix" };
    const variantes: Array<{
      sku: string;
      talla: string;
      color: string;
      colorHex: string;
      stock: number;
    }> = Array.isArray(body.variantes) ? body.variantes : [];

    if (!nombre || !descripcion || !Number.isFinite(precioUsd) || precioUsd <= 0) {
      return jsonError("Nombre, descripción y precio válido son obligatorios.");
    }
    if (!Number.isInteger(categoriaId) || categoriaId <= 0) {
      return jsonError("Categoría inválida.");
    }
    if (!["Mujer", "Hombre", "Unisex"].includes(genero)) {
      return jsonError("Género inválido.");
    }
    if (variantes.length === 0) {
      return jsonError("Debe incluir al menos una variante SKU.");
    }

    const baseSlug = nombre
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const slug = `${baseSlug}-${Date.now().toString(36).slice(-4)}`;

    const created = await transaction(async (tx) => {
      const prod = await tx.queryOne<{ id: number; slug: string }>(
        `INSERT INTO productos (categoria_id, nombre, slug, descripcion, especificaciones, precio_usd, genero, imagen_url, destacado, activo)
         VALUES ($1, $2, $3, $4, $5::jsonb, $6, $7, $8, $9, TRUE)
         RETURNING id, slug`,
        [
          categoriaId,
          nombre,
          slug,
          descripcion,
          JSON.stringify(especificaciones),
          precioUsd,
          genero,
          imagenUrl,
          destacado,
        ]
      );
      if (!prod) throw new Error("Fallo al crear producto.");

      for (const v of variantes) {
        const sku = String(v.sku ?? "").trim().toUpperCase();
        const talla = String(v.talla ?? "").trim();
        const color = String(v.color ?? "").trim();
        const colorHex = String(v.colorHex ?? "#18181B").trim();
        const stock = Math.max(0, Math.floor(Number(v.stock ?? 0)));
        if (!sku || !talla || !color) {
          throw new Error("Cada variante requiere SKU, talla y color.");
        }
        await tx.execute(
          `INSERT INTO variantes_sku (producto_id, sku, talla, color, color_hex, stock)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [prod.id, sku, talla, color, colorHex, stock]
        );
      }

      return prod;
    });

    return NextResponse.json({ ok: true, producto: created }, { status: 201 });
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : "Error creando producto.";
    return jsonError(msg, 400);
  }
}
