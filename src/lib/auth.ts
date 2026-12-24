import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { ensureCmsAdminConfig, getCmsAdminConfig } from "./admin-config";
import { verifySameOrigin } from "./security";

export const CMS_COOKIE_NAME = "dami_cms_session";
const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours

export interface CmsSessionPayload {
  u: string;
  v: number;
  exp: number;
}

function getSessionSecret(): string {
  const envSecret = process.env.ADMIN_SESSION_SECRET;
  if (envSecret && envSecret.length >= 32) {
    return envSecret;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "ADMIN_SESSION_SECRET must be set to at least 32 characters in production."
    );
  }
  // Dev-only deterministic fallback when secret isn't set locally
  const seed =
    process.env.DAMI_AWS_RDS_HOST ||
    process.env.AWS_RDS_HOST ||
    "dami-fallback-dev-secret-change-in-env";
  return createHmac("sha256", "dami-session-key").update(seed).digest("hex");
}

export function signSessionToken(payload: CmsSessionPayload): string {
  const data = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = createHmac("sha256", getSessionSecret()).update(data).digest("base64url");
  return `${data}.${sig}`;
}

export function verifySessionToken(token: string | undefined | null): CmsSessionPayload | null {
  if (!token || !token.includes(".")) return null;
  const [data, sig] = token.split(".");
  if (!data || !sig) return null;

  try {
    const expectedSig = createHmac("sha256", getSessionSecret()).update(data).digest("base64url");
    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) {
      return null;
    }

    const parsed = JSON.parse(Buffer.from(data, "base64url").toString("utf8")) as CmsSessionPayload;
    if (
      typeof parsed?.u !== "string" ||
      typeof parsed?.v !== "number" ||
      typeof parsed?.exp !== "number"
    ) {
      return null;
    }
    if (parsed.exp <= Math.floor(Date.now() / 1000)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function getAuthenticatedCmsSession(): Promise<{
  username: string;
  adminPath: string;
  sessionVersion: number;
} | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(CMS_COOKIE_NAME)?.value;
  const payload = verifySessionToken(token);
  if (!payload) return null;

  try {
    const cfg = (await getCmsAdminConfig()) ?? (await ensureCmsAdminConfig());
    if (
      payload.u !== cfg.username ||
      payload.v !== cfg.sessionVersion
    ) {
      return null;
    }
    return {
      username: cfg.username,
      adminPath: cfg.adminPath,
      sessionVersion: cfg.sessionVersion,
    };
  } catch {
    return null;
  }
}

export async function requireCmsSession() {
  const session = await getAuthenticatedCmsSession();
  if (!session) {
    return {
      ok: false as const,
      response: NextResponse.json(
        { ok: false, error: "Unauthorized. Please sign in to the Dami CMS." },
        { status: 401, headers: { "Cache-Control": "no-store" } }
      ),
    };
  }
  return { ok: true as const, session };
}

export async function requireCmsMutation(req: NextRequest) {
  const originCheck = verifySameOrigin(req);
  if (!originCheck.ok) return originCheck;
  return requireCmsSession();
}

export function isHttpsRequest(req?: {
  nextUrl?: { protocol?: string };
  headers?: { get(name: string): string | null };
}): boolean {
  if (!req) return false;
  const proto = req.headers?.get("x-forwarded-proto") || req.nextUrl?.protocol || "";
  return proto.startsWith("https");
}

export function attachSessionCookie(
  res: NextResponse,
  username: string,
  sessionVersion: number,
  isHttps = false
) {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const token = signSessionToken({ u: username, v: sessionVersion, exp });
  res.cookies.set({
    name: CMS_COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: "strict",
    secure: isHttps || process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export function clearSessionCookie(res: NextResponse, isHttps = false) {
  res.cookies.set({
    name: CMS_COOKIE_NAME,
    value: "",
    httpOnly: true,
    sameSite: "strict",
    secure: isHttps || process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}
