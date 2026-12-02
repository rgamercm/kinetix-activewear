import { cookies } from "next/headers";
import {
  AUTH_COOKIE_NAME,
  CART_COOKIE_NAME,
  verifySessionToken,
  type SessionPayload,
} from "./crypto-auth";

export * from "./crypto-auth";

export async function getSessionFromCookies(): Promise<SessionPayload | null> {
  try {
    const jar = await cookies();
    const token = jar.get(AUTH_COOKIE_NAME)?.value;
    if (!token) return null;
    return verifySessionToken(token);
  } catch {
    return null;
  }
}

export async function getCartSidFromCookies(): Promise<string | null> {
  try {
    const jar = await cookies();
    return jar.get(CART_COOKIE_NAME)?.value ?? null;
  } catch {
    return null;
  }
}
