import { NextRequest, NextResponse } from "next/server";
import { execute, queryOne, transaction } from "@/lib/db";
import { getProductBySlug } from "@/lib/domain";
import { jsonError, requireAdmin } from "@/lib/api-helpers";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const data = await getProductBySlug(slug);
    if (!data.product) {
      return jsonError("Producto no encontrado.", 404);
    }
    return NextResponse.json(data);
  } catch (err) {
    console.error("GET /api/productos/[slug] error:", err);
    return jsonError("Error cargando detalle del producto.", 500);
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const admin = await requireAdmin();
  if ("errorResponse" in admin) return admin.errorResponse;

  try {
    const { slug } = await context.params;
    const existing = await queryOne<{ id: number }>(
      "SELECT id FROM productos WHERE slug = $1",
      [slug]
    );
    if (!existing) {
      return jsonError("Producto no encontrado.", 404);
    }

    const body = await req.json();
    await transaction(async (tx) => {
      if (body.precioUsd !== undefined) {
        const price = Number(body.precioUsd);
        if (!Number.isFinite(price) || price <= 0) {
          throw new Error("Precio inválido.");
        }
        await tx.execute("UPDATE productos SET precio_usd = $1 WHERE id = $2", [
          price,
          existing.id,
        ]);
      }
      if (body.activo !== undefined) {
        await tx.execute("UPDATE productos SET activo = $1 WHERE id = $2", [
          Boolean(body.activo),
          existing.id,
        ]);
      }
      if (body.destacado !== undefined) {
        await tx.execute("UPDATE productos SET destacado = $1 WHERE id = $2", [
          Boolean(body.destacado),
          existing.id,
        ]);
      }
      if (Array.isArray(body.variantesStock)) {
        for (const item of body.variantesStock) {
          const varId = Number(item.id);
          const stock = Math.max(0, Math.floor(Number(item.stock)));
          if (Number.isInteger(varId)) {
            await tx.execute(
              "UPDATE variantes_sku SET stock = $1 WHERE id = $2 AND producto_id = $3",
              [stock, varId, existing.id]
            );
          }
        }
      }
    });

    const updated = await getProductBySlug(slug);
    return NextResponse.json({ ok: true, ...updated });
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : "Error actualizando producto.";
    return jsonError(msg, 400);
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const admin = await requireAdmin();
  if ("errorResponse" in admin) return admin.errorResponse;

  const { slug } = await context.params;
  const res = await execute(
    "UPDATE productos SET activo = FALSE WHERE slug = $1",
    [slug]
  );
  if (res.rowCount === 0) {
    return jsonError("Producto no encontrado.", 404);
  }
  return NextResponse.json({ ok: true });
}
