import { NextRequest, NextResponse } from "next/server";
import { queryOne } from "@/lib/db";
import {
  AUTH_COOKIE_NAME,
  getCartSidFromCookies,
  signSessionToken,
  verifyPassword,
} from "@/lib/auth";
import {
  getActiveVipSubscription,
  getPendingVipSubscription,
  mergeGuestCartIntoUser,
} from "@/lib/domain";
import { buildCookieOptions, jsonError } from "@/lib/api-helpers";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");

    if (!email || !password) {
      return jsonError("Correo y contraseña requeridos.");
    }

    const user = await queryOne<{
      id: number;
      nombre: string;
      email: string;
      password_hash: string;
      telefono: string | null;
      rol: "cliente" | "admin";
    }>(
      "SELECT id, nombre, email, password_hash, telefono, rol FROM usuarios WHERE email = $1",
      [email]
    );

    if (!user || !verifyPassword(password, user.password_hash)) {
      return jsonError("Credenciales incorrectas.", 401);
    }

    const guestSid = await getCartSidFromCookies();
    await mergeGuestCartIntoUser(guestSid, user.id);

    const [vip, pendingVip] = await Promise.all([
      getActiveVipSubscription(user.id),
      getPendingVipSubscription(user.id),
    ]);
    const token = signSessionToken({
      userId: user.id,
      email: user.email,
      nombre: user.nombre,
      rol: user.rol,
    });

    const res = NextResponse.json({
      ok: true,
      user: {
        id: user.id,
        nombre: user.nombre,
        email: user.email,
        telefono: user.telefono,
        rol: user.rol,
        vip,
        pendingVip,
      },
    });
    res.cookies.set(
      AUTH_COOKIE_NAME,
      token,
      buildCookieOptions(req, 60 * 60 * 24 * 7)
    );
    return res;
  } catch (err) {
    console.error("POST /api/auth/login error:", err);
    return jsonError("Error al iniciar sesión.", 500);
  }
}
