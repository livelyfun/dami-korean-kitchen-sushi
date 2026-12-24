import { NextRequest, NextResponse } from "next/server";
import { clearSessionCookie, isHttpsRequest } from "@/lib/auth";
import { verifySameOrigin } from "@/lib/security";

export async function POST(req: NextRequest) {
  const originCheck = verifySameOrigin(req);
  if (!originCheck.ok) return originCheck.response;

  const res = NextResponse.json(
    { ok: true },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
  clearSessionCookie(res, isHttpsRequest(req));
  return res;
}
