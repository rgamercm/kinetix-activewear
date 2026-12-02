import { NextRequest, NextResponse } from "next/server";
import { queryOne } from "@/lib/db";
import { jsonError, requireUser } from "@/lib/api-helpers";

export async function POST(req: NextRequest) {
  const auth = await requireUser();
  if ("errorResponse" in auth) return auth.errorResponse;

  try {
    const body = await req.json();
    const productoId = Number(body.productoId);
    const calificacion = Number(body.calificacion);
    const comentario = String(body.comentario ?? "").trim();

    if (!Number.isInteger(productoId) || productoId <= 0) {
      return jsonError("Producto inválido.");
    }
    if (!Number.isInteger(calificacion) || calificacion < 1 || calificacion > 5) {
      return jsonError("La calificación debe estar entre 1 y 5.");
    }
    if (comentario.length < 5) {
      return jsonError("El comentario debe tener al menos 5 caracteres.");
    }

    const row = await queryOne<{
      id: number;
      calificacion: number;
      comentario: string;
      creado_en: string;
    }>(
      `INSERT INTO resenas (producto_id, usuario_id, calificacion, comentario)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (producto_id, usuario_id)
       DO UPDATE SET calificacion = EXCLUDED.calificacion, comentario = EXCLUDED.comentario, creado_en = NOW()
       RETURNING id, calificacion, comentario, creado_en`,
      [productoId, auth.user.userId, calificacion, comentario]
    );

    return NextResponse.json({
      ok: true,
      resena: {
        id: row!.id,
        usuarioNombre: auth.user.nombre,
        calificacion: Number(row!.calificacion),
        comentario: row!.comentario,
        creadoEn: row!.creado_en,
      },
    });
  } catch {
    return jsonError("No se pudo guardar la reseña.", 500);
  }
}
