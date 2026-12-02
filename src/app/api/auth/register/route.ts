import { NextRequest, NextResponse } from "next/server";
import { queryOne } from "@/lib/db";
import {
  AUTH_COOKIE_NAME,
  getCartSidFromCookies,
  hashPassword,
  signSessionToken,
} from "@/lib/auth";
import { mergeGuestCartIntoUser } from "@/lib/domain";
import { jsonError } from "@/lib/api-helpers";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const nombre = String(body.nombre ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");
    const telefono = String(body.telefono ?? "").trim() || null;

    if (nombre.length < 2) {
      return jsonError("Ingresa tu nombre completo (mínimo 2 caracteres).");
    }
    if (!email.includes("@") || !email.includes(".")) {
      return jsonError("Correo electrónico inválido.");
    }
    if (password.length < 6) {
      return jsonError("La contraseña debe tener al menos 6 caracteres.");
    }

    const exists = await queryOne<{ id: number }>(
      "SELECT id FROM usuarios WHERE email = $1",
      [email]
    );
    if (exists) {
      return jsonError("Ya existe una cuenta registrada con ese correo.", 409);
    }

    const passwordHash = hashPassword(password);
    const created = await queryOne<{
      id: number;
      nombre: string;
      email: string;
      telefono: string | null;
      rol: "cliente" | "admin";
    }>(
      `INSERT INTO usuarios (nombre, email, password_hash, telefono, rol)
       VALUES ($1, $2, $3, $4, 'cliente')
       RETURNING id, nombre, email, telefono, rol`,
      [nombre, email, passwordHash, telefono]
    );

    if (!created) {
      return jsonError("No se pudo crear la cuenta.", 500);
    }

    const guestSid = await getCartSidFromCookies();
    await mergeGuestCartIntoUser(guestSid, created.id);

    const token = signSessionToken({
      userId: created.id,
      email: created.email,
      nombre: created.nombre,
      rol: created.rol,
    });

    const res = NextResponse.json(
      { ok: true, user: { ...created, vip: null } },
      { status: 201 }
    );
    res.cookies.set(AUTH_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch (err) {
    console.error("POST /api/auth/register error:", err);
    return jsonError("Error al registrar usuario.", 500);
  }
}
