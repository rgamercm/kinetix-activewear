import { NextRequest, NextResponse } from "next/server";
import { execute, queryOne } from "@/lib/db";
import { buildCartSummary } from "@/lib/domain";
import {
  attachCartCookieIfNeeded,
  jsonError,
  resolveCartIdentity,
} from "@/lib/api-helpers";

export async function GET(req: NextRequest) {
  try {
    const cupon = req.nextUrl.searchParams.get("cupon");
    const { carritoId, userId, newGuestSid } = await resolveCartIdentity();
    const summary = await buildCartSummary({
      carritoId,
      userId,
      couponCode: cupon,
    });
    const res = NextResponse.json(summary);
    return attachCartCookieIfNeeded(res, newGuestSid, req);
  } catch (err) {
    console.error("GET /api/carrito error:", err);
    return jsonError("Error obteniendo el carrito.", 500);
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const varianteId = Number(body.varianteId);
    const cantidad = Math.max(1, Math.floor(Number(body.cantidad ?? 1)));
    const cupon = typeof body.cupon === "string" ? body.cupon : null;

    if (!Number.isInteger(varianteId) || varianteId <= 0) {
      return jsonError("Variante SKU inválida.");
    }

    const variant = await queryOne<{ id: number; stock: number }>(
      "SELECT id, stock FROM variantes_sku WHERE id = $1",
      [varianteId]
    );
    if (!variant) {
      return jsonError("Variante no encontrada.", 404);
    }
    if (Number(variant.stock) <= 0) {
      return jsonError("Esta talla/color está agotada.");
    }

    const { carritoId, userId, newGuestSid } = await resolveCartIdentity();

    const existing = await queryOne<{ id: number; cantidad: number }>(
      "SELECT id, cantidad FROM carrito_items WHERE carrito_id = $1 AND variante_id = $2",
      [carritoId, varianteId]
    );

    const nextQty = (existing ? Number(existing.cantidad) : 0) + cantidad;
    if (nextQty > Number(variant.stock)) {
      return jsonError(
        `Solo quedan ${variant.stock} unidades disponibles de esta variante.`
      );
    }

    if (existing) {
      await execute(
        "UPDATE carrito_items SET cantidad = $1 WHERE id = $2",
        [nextQty, existing.id]
      );
    } else {
      await execute(
        "INSERT INTO carrito_items (carrito_id, variante_id, cantidad) VALUES ($1, $2, $3)",
        [carritoId, varianteId, nextQty]
      );
    }

    await execute("UPDATE carritos SET actualizado_en = NOW() WHERE id = $1", [
      carritoId,
    ]);

    const summary = await buildCartSummary({
      carritoId,
      userId,
      couponCode: cupon,
    });
    const res = NextResponse.json(summary);
    return attachCartCookieIfNeeded(res, newGuestSid, req);
  } catch (err) {
    console.error("POST /api/carrito error:", err);
    return jsonError("No se pudo agregar el producto al carrito.", 500);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const itemId = Number(body.itemId);
    const cantidad = Math.floor(Number(body.cantidad));
    const cupon = typeof body.cupon === "string" ? body.cupon : null;

    if (!Number.isInteger(itemId) || itemId <= 0) {
      return jsonError("Ítem inválido.");
    }

    const { carritoId, userId, newGuestSid } = await resolveCartIdentity();

    const item = await queryOne<{ id: number; stock: number }>(
      `SELECT ci.id, v.stock
       FROM carrito_items ci
       JOIN variantes_sku v ON v.id = ci.variante_id
       WHERE ci.id = $1 AND ci.carrito_id = $2`,
      [itemId, carritoId]
    );
    if (!item) {
      return jsonError("Ítem no encontrado en tu carrito.", 404);
    }

    if (cantidad <= 0) {
      await execute("DELETE FROM carrito_items WHERE id = $1", [itemId]);
    } else {
      if (cantidad > Number(item.stock)) {
        return jsonError(`Stock máximo disponible: ${item.stock} unidades.`);
      }
      await execute("UPDATE carrito_items SET cantidad = $1 WHERE id = $2", [
        cantidad,
        itemId,
      ]);
    }

    const summary = await buildCartSummary({
      carritoId,
      userId,
      couponCode: cupon,
    });
    const res = NextResponse.json(summary);
    return attachCartCookieIfNeeded(res, newGuestSid, req);
  } catch (err) {
    console.error("PATCH /api/carrito error:", err);
    return jsonError("Error actualizando carrito.", 500);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const itemIdParam = req.nextUrl.searchParams.get("itemId");
    const cupon = req.nextUrl.searchParams.get("cupon");
    const { carritoId, userId, newGuestSid } = await resolveCartIdentity();

    if (itemIdParam) {
      await execute(
        "DELETE FROM carrito_items WHERE id = $1 AND carrito_id = $2",
        [Number(itemIdParam), carritoId]
      );
    } else {
      await execute("DELETE FROM carrito_items WHERE carrito_id = $1", [
        carritoId,
      ]);
    }

    const summary = await buildCartSummary({
      carritoId,
      userId,
      couponCode: cupon,
    });
    const res = NextResponse.json(summary);
    return attachCartCookieIfNeeded(res, newGuestSid, req);
  } catch (err) {
    console.error("DELETE /api/carrito error:", err);
    return jsonError("Error eliminando del carrito.", 500);
  }
}
