import { NextResponse } from "next/server";
import { queryOne } from "@/lib/db";
import { getSessionFromCookies } from "@/lib/auth";
import { getActiveVipSubscription } from "@/lib/domain";

export async function GET() {
  const session = await getSessionFromCookies();
  if (!session) {
    return NextResponse.json({ user: null });
  }

  const user = await queryOne<{
    id: number;
    nombre: string;
    email: string;
    telefono: string | null;
    rol: "cliente" | "admin";
  }>("SELECT id, nombre, email, telefono, rol FROM usuarios WHERE id = $1", [
    session.userId,
  ]);

  if (!user) {
    return NextResponse.json({ user: null });
  }

  const vip = await getActiveVipSubscription(user.id);
  return NextResponse.json({
    user: {
      ...user,
      vip,
    },
  });
}
