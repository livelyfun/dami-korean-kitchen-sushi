import { createHash, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { ensureCmsAdminConfig, verifyPassword } from "@/lib/admin-config";
import { attachSessionCookie, isHttpsRequest } from "@/lib/auth";
import { parseJsonBody } from "@/lib/http";

const loginSchema = z.object({
  username: z.string().trim().min(1, "Username is required."),
  password: z.string().min(1, "Password is required."),
});

export async function POST(req: NextRequest) {
  const parsedBody = await parseJsonBody(req);
  if (!parsedBody.ok) return parsedBody.response;

  try {
    const parsed = loginSchema.safeParse(parsedBody.data);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: "Please enter both username and password." },
        { status: 400 }
      );
    }

    const cfg = await ensureCmsAdminConfig();
    const uInputDigest = createHash("sha256").update(parsed.data.username).digest();
    const uStoredDigest = createHash("sha256").update(cfg.username).digest();
    const usernameMatches = timingSafeEqual(uInputDigest, uStoredDigest);
    const passwordMatches = verifyPassword(parsed.data.password, cfg.passwordHash);

    if (!usernameMatches || !passwordMatches) {
      return NextResponse.json(
        { ok: false, error: "Invalid administrator username or password." },
        { status: 401 }
      );
    }

    const res = NextResponse.json(
      {
        ok: true,
        username: cfg.username,
        adminPath: cfg.adminPath,
      },
      { status: 200 }
    );
    attachSessionCookie(res, cfg.username, cfg.sessionVersion, isHttpsRequest(req));
    return res;
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "Authentication failed.",
      },
      { status: 500 }
    );
  }
}
