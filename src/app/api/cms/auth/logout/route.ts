import { NextRequest, NextResponse } from "next/server";
import { clearSessionCookie, isHttpsRequest } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const res = NextResponse.json({ ok: true }, { status: 200 });
  clearSessionCookie(res, isHttpsRequest(req));
  return res;
}
