import { NextRequest, NextResponse } from "next/server";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  ALLOWED_VIDEO_MIME_TYPES,
  MAX_IMAGE_UPLOAD_BYTES,
  MAX_VIDEO_UPLOAD_BYTES,
} from "@/lib/validation";

const MAX_BUCKETS = 2000;
const rateBuckets = new Map<string, number[]>();

const LOGIN_LOCKOUT_THRESHOLD = 5;
const LOGIN_LOCKOUT_WINDOW_MS = 15 * 60_000;
const loginFailures = new Map<string, { count: number; lockUntil: number }>();

function pruneBuckets(now: number, maxWindowMs: number) {
  if (rateBuckets.size <= MAX_BUCKETS) return;
  for (const [key, timestamps] of rateBuckets.entries()) {
    const fresh = timestamps.filter((t) => now - t < maxWindowMs);
    if (fresh.length === 0) rateBuckets.delete(key);
    else rateBuckets.set(key, fresh);
  }
}

export function getClientIp(req: NextRequest): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) {
    const first = fwd.split(",")[0]?.trim();
    if (first) return first.slice(0, 64);
  }
  const realIp = req.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp.slice(0, 64);
  return "unknown";
}

export function checkRateLimit(
  bucket: string,
  key: string,
  limit: number,
  windowMs: number
): { allowed: true; remaining: number } | { allowed: false; retryAfterSec: number } {
  const now = Date.now();
  pruneBuckets(now, windowMs);

  const compositeKey = `${bucket}:${key}`;
  const recent = (rateBuckets.get(compositeKey) ?? []).filter(
    (ts) => now - ts < windowMs
  );

  if (recent.length >= limit) {
    const oldest = recent[0] ?? now;
    const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    rateBuckets.set(compositeKey, recent);
    return { allowed: false, retryAfterSec };
  }

  recent.push(now);
  rateBuckets.set(compositeKey, recent);
  return { allowed: true, remaining: Math.max(0, limit - recent.length) };
}

export function rateLimitResponse(
  retryAfterSec: number,
  message = "Too many requests. Please wait and try again."
): NextResponse {
  return NextResponse.json(
    {
      ok: false,
      code: "RATE_LIMITED",
      error: message,
      retryAfterSec,
    },
    {
      status: 429,
      headers: {
        "Retry-After": String(retryAfterSec),
        "Cache-Control": "no-store",
      },
    }
  );
}

function getLockoutKeys(ip: string, username: string): string[] {
  const userNorm = username.trim().toLowerCase() || "unknown";
  return [`ip:${ip}`, `user:${userNorm}`];
}

export function checkLoginLockout(
  ip: string,
  username: string
): { locked: false } | { locked: true; retryAfterSec: number } {
  const now = Date.now();
  for (const key of getLockoutKeys(ip, username)) {
    const entry = loginFailures.get(key);
    if (!entry) continue;
    if (entry.lockUntil > now) {
      return {
        locked: true,
        retryAfterSec: Math.max(1, Math.ceil((entry.lockUntil - now) / 1000)),
      };
    }
    if (entry.lockUntil > 0 && entry.lockUntil <= now) {
      loginFailures.delete(key);
    }
  }
  return { locked: false };
}

export function recordFailedLogin(ip: string, username: string): void {
  const now = Date.now();
  if (loginFailures.size > MAX_BUCKETS) {
    for (const [key, entry] of loginFailures.entries()) {
      if (entry.lockUntil > 0 && entry.lockUntil <= now) {
        loginFailures.delete(key);
      }
    }
  }
  for (const key of getLockoutKeys(ip, username)) {
    const current = loginFailures.get(key) ?? { count: 0, lockUntil: 0 };
    const nextCount = current.count + 1;
    const lockUntil =
      nextCount >= LOGIN_LOCKOUT_THRESHOLD ? now + LOGIN_LOCKOUT_WINDOW_MS : 0;
    loginFailures.set(key, { count: nextCount, lockUntil });
  }
}

export function clearFailedLogins(ip: string, username: string): void {
  for (const key of getLockoutKeys(ip, username)) {
    loginFailures.delete(key);
  }
}

export function verifySameOrigin(
  req: NextRequest
): { ok: true } | { ok: false; response: NextResponse } {
  const secFetchSite = req.headers.get("sec-fetch-site");
  if (secFetchSite === "cross-site") {
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, error: "Cross-site request blocked." },
        { status: 403, headers: { "Cache-Control": "no-store" } }
      ),
    };
  }

  const expectedHosts = new Set<string>();
  const reqHost = req.headers.get("x-forwarded-host") || req.headers.get("host");
  if (reqHost) {
    expectedHosts.add(reqHost.split(",")[0].trim().toLowerCase());
  }
  const siteUrlEnv = process.env.NEXT_PUBLIC_SITE_URL;
  if (siteUrlEnv) {
    try {
      expectedHosts.add(new URL(siteUrlEnv).host.toLowerCase());
    } catch {
      // ignore invalid env URL
    }
  }

  const originHeader = req.headers.get("origin");
  const refererHeader = req.headers.get("referer");
  const checkUrl = originHeader || refererHeader;

  if (checkUrl && expectedHosts.size > 0) {
    try {
      const sourceHost = new URL(checkUrl).host.toLowerCase();
      if (!expectedHosts.has(sourceHost)) {
        return {
          ok: false,
          response: NextResponse.json(
            { ok: false, error: "Invalid request origin." },
            { status: 403, headers: { "Cache-Control": "no-store" } }
          ),
        };
      }
    } catch {
      return {
        ok: false,
        response: NextResponse.json(
          { ok: false, error: "Malformed request origin." },
          { status: 403, headers: { "Cache-Control": "no-store" } }
        ),
      };
    }
  }

  return { ok: true };
}

function hasValidMagicBytes(mime: string, buf: Buffer): boolean {
  if (buf.length < 12) return false;
  switch (mime) {
    case "image/jpeg":
      return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
    case "image/png":
      return (
        buf[0] === 0x89 &&
        buf[1] === 0x50 &&
        buf[2] === 0x4e &&
        buf[3] === 0x47 &&
        buf[4] === 0x0d &&
        buf[5] === 0x0a &&
        buf[6] === 0x1a &&
        buf[7] === 0x0a
      );
    case "image/webp":
      return (
        buf.toString("ascii", 0, 4) === "RIFF" &&
        buf.toString("ascii", 8, 12) === "WEBP"
      );
    case "image/avif":
      return (
        buf.toString("ascii", 4, 8) === "ftyp" &&
        /^(avif|avis|mif1|msf1)$/.test(buf.toString("ascii", 8, 12))
      );
    case "video/mp4":
      return buf.toString("ascii", 4, 8) === "ftyp";
    case "video/webm":
      return (
        buf[0] === 0x1a &&
        buf[1] === 0x45 &&
        buf[2] === 0xdf &&
        buf[3] === 0xa3
      );
    default:
      return false;
  }
}

export function validateUploadedFile(
  file: File,
  buffer: Buffer
):
  | { ok: true; resourceType: "image" | "video" }
  | { ok: false; error: string } {
  if (buffer.length === 0) {
    return { ok: false, error: "Uploaded file is empty." };
  }

  const mime = (file.type || "").toLowerCase();
  const isImage = (ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(mime);
  const isVideo = (ALLOWED_VIDEO_MIME_TYPES as readonly string[]).includes(mime);

  if (!isImage && !isVideo) {
    return {
      ok: false,
      error:
        "Unsupported file type. Allowed: JPEG, PNG, WebP, AVIF images or MP4, WebM videos (SVG/HTML blocked).",
    };
  }

  const maxBytes = isImage ? MAX_IMAGE_UPLOAD_BYTES : MAX_VIDEO_UPLOAD_BYTES;
  if (buffer.length > maxBytes) {
    const label = isImage ? "10 MB" : "50 MB";
    return {
      ok: false,
      error: `File exceeds the ${label} upload limit.`,
    };
  }

  if (!hasValidMagicBytes(mime, buffer)) {
    return {
      ok: false,
      error: "File contents do not match its declared image or video format.",
    };
  }

  return { ok: true, resourceType: isImage ? "image" : "video" };
}

export function safeErrorResponse(
  publicMessage: string,
  error: unknown,
  status = 500
): NextResponse {
  console.error(`[dami-api] ${publicMessage}:`, error);
  const isProd = process.env.NODE_ENV === "production";
  const detail =
    !isProd && error instanceof Error ? error.message : publicMessage;
  return NextResponse.json(
    { ok: false, error: detail },
    { status, headers: { "Cache-Control": "no-store" } }
  );
}
