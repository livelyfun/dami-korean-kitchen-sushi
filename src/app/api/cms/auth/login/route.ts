import { createHash, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { ensureCmsAdminConfig, verifyPassword } from "@/lib/admin-config";
import { attachSessionCookie, isHttpsRequest } from "@/lib/auth";
import { parseJsonBody } from "@/lib/http";
import { cmsLoginSchema, extractFieldErrors } from "@/lib/validation";
import {
  checkLoginLockout,
  checkRateLimit,
  clearFailedLogins,
  getClientIp,
  rateLimitResponse,
  recordFailedLogin,
  safeErrorResponse,
  verifySameOrigin,
} from "@/lib/security";

export async function POST(req: NextRequest) {
  const originCheck = verifySameOrigin(req);
  if (!originCheck.ok) return originCheck.response;

  const ip = getClientIp(req);
  const rl = checkRateLimit("cms-login", ip, 10, 15 * 60_000);
  if (!rl.allowed) {
    return rateLimitResponse(
      rl.retryAfterSec,
      "Too many sign-in attempts. Please wait and try again."
    );
  }

  const parsedBody = await parseJsonBody(req);
  if (!parsedBody.ok) return parsedBody.response;

  try {
    const parsed = cmsLoginSchema.safeParse(parsedBody.data);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message || "Please enter both username and password.",
          fieldErrors: extractFieldErrors(parsed.error),
        },
        { status: 400 }
      );
    }

    const lockout = checkLoginLockout(ip, parsed.data.username);
    if (lockout.locked) {
      const minutes = Math.max(1, Math.ceil(lockout.retryAfterSec / 60));
      return rateLimitResponse(
        lockout.retryAfterSec,
        `Account temporarily locked due to repeated failed attempts. Try again in ${minutes} min.`
      );
    }

    const cfg = await ensureCmsAdminConfig();
    const uInputDigest = createHash("sha256").update(parsed.data.username).digest();
    const uStoredDigest = createHash("sha256").update(cfg.username).digest();
    const usernameMatches = timingSafeEqual(uInputDigest, uStoredDigest);
    const passwordMatches = verifyPassword(parsed.data.password, cfg.passwordHash);

    if (!usernameMatches || !passwordMatches) {
      recordFailedLogin(ip, parsed.data.username);
      return NextResponse.json(
        { ok: false, error: "Invalid administrator username or password." },
        { status: 401, headers: { "Cache-Control": "no-store" } }
      );
    }

    clearFailedLogins(ip, parsed.data.username);

    const res = NextResponse.json(
      {
        ok: true,
        username: cfg.username,
        adminPath: cfg.adminPath,
      },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
    attachSessionCookie(res, cfg.username, cfg.sessionVersion, isHttpsRequest(req));
    return res;
  } catch (error) {
    return safeErrorResponse("Authentication failed.", error, 500);
  }
}
