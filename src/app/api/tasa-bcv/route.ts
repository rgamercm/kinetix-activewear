import { NextRequest, NextResponse } from "next/server";
import { getOfficialBcvRate } from "@/lib/bcv";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const refresh = req.nextUrl.searchParams.get("refresh") === "1";
  const bcv = await getOfficialBcvRate(refresh);
  return NextResponse.json({
    ok: true,
    ...bcv,
  });
}
