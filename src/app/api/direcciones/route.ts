import { NextRequest, NextResponse } from "next/server";
import { execute, query, queryOne } from "@/lib/db";
import { jsonError, requireUser } from "@/lib/api-helpers";

export async function GET() {
  const auth = await requireUser();
  if ("errorResponse" in auth) return auth.errorResponse;

  const rows = await query(
    `SELECT id, alias, destinatario, telefono, ciudad, estado, linea_direccion, codigo_postal, es_principal
     FROM direcciones
     WHERE usuario_id = $1
     ORDER BY es_principal DESC, id DESC`,
    [auth.user.userId]
  );

  return NextResponse.json({ direcciones: rows });
}

export async function POST(req: NextRequest) {
  const auth = await requireUser();
  if ("errorResponse" in auth) return auth.errorResponse;

  try {
    const body = await req.json();
    const alias = String(body.alias ?? "Principal").trim();
    const destinatario = String(body.destinatario ?? auth.user.nombre).trim();
    const telefono = String(body.telefono ?? "").trim();
    const ciudad = String(body.ciudad ?? "").trim();
    const estado = String(body.estado ?? "").trim();
    const lineaDireccion = String(body.lineaDireccion ?? "").trim();
    const codigoPostal = String(body.codigoPostal ?? "").trim();
    const esPrincipal = Boolean(body.esPrincipal);

    if (!destinatario || !telefono || !ciudad || !estado || lineaDireccion.length < 5) {
      return jsonError("Completa todos los campos obligatorios de la dirección.");
    }

    if (esPrincipal) {
      await execute(
        "UPDATE direcciones SET es_principal = FALSE WHERE usuario_id = $1",
        [auth.user.userId]
      );
    }

    const row = await queryOne(
      `INSERT INTO direcciones (usuario_id, alias, destinatario, telefono, ciudad, estado, linea_direccion, codigo_postal, es_principal)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING id, alias, destinatario, telefono, ciudad, estado, linea_direccion, codigo_postal, es_principal`,
      [
        auth.user.userId,
        alias,
        destinatario,
        telefono,
        ciudad,
        estado,
        lineaDireccion,
        codigoPostal,
        esPrincipal,
      ]
    );

    return NextResponse.json({ ok: true, direccion: row }, { status: 201 });
  } catch (err) {
    console.error("POST /api/direcciones error:", err);
    return jsonError("No se pudo guardar la dirección.", 500);
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireUser();
  if ("errorResponse" in auth) return auth.errorResponse;

  const id = Number(req.nextUrl.searchParams.get("id"));
  if (!Number.isInteger(id) || id <= 0) {
    return jsonError("ID de dirección inválido.");
  }

  await execute(
    "DELETE FROM direcciones WHERE id = $1 AND usuario_id = $2",
    [id, auth.user.userId]
  );
  return NextResponse.json({ ok: true });
}
