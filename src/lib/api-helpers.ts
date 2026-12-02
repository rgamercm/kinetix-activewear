import { NextResponse } from "next/server";
import {
  CART_COOKIE_NAME,
  createGuestCartToken,
  getCartSidFromCookies,
  getSessionFromCookies,
  type SessionPayload,
} from "./auth";
import { getOrCreateCartId } from "./domain";

export function jsonError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export async function requireUser(): Promise<
  { user: SessionPayload } | { errorResponse: NextResponse }
> {
  const user = await getSessionFromCookies();
  if (!user) {
    return { errorResponse: jsonError("Debes iniciar sesión para continuar.", 401) };
  }
  return { user };
}

export async function requireAdmin(): Promise<
  { user: SessionPayload } | { errorResponse: NextResponse }
> {
  const auth = await requireUser();
  if ("errorResponse" in auth) return auth;
  if (auth.user.rol !== "admin") {
    return {
      errorResponse: jsonError("Acceso restringido a administradores.", 403),
    };
  }
  return auth;
}

export async function resolveCartIdentity(): Promise<{
  carritoId: number;
  userId: number | null;
  newGuestSid: string | null;
}> {
  const user = await getSessionFromCookies();
  if (user) {
    const carritoId = await getOrCreateCartId({ userId: user.userId });
    return { carritoId, userId: user.userId, newGuestSid: null };
  }
  let sid = await getCartSidFromCookies();
  let newGuestSid: string | null = null;
  if (!sid) {
    sid = createGuestCartToken();
    newGuestSid = sid;
  }
  const carritoId = await getOrCreateCartId({ sessionToken: sid });
  return { carritoId, userId: null, newGuestSid };
}

export function attachCartCookieIfNeeded(
  response: NextResponse,
  newGuestSid: string | null
) {
  if (newGuestSid) {
    response.cookies.set(CART_COOKIE_NAME, newGuestSid, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
  }
  return response;
}
