import { NextRequest, NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import {
  ensureCmsAdminConfig,
  hashPassword,
  normalizeAdminPath,
  verifyPassword,
} from "@/lib/admin-config";
import { attachSessionCookie, isHttpsRequest, requireCmsMutation } from "@/lib/auth";
import { parseJsonBody } from "@/lib/http";
import { cmsSecuritySettingsSchema, extractFieldErrors } from "@/lib/validation";
import { safeErrorResponse } from "@/lib/security";

export async function PATCH(req: NextRequest) {
  const auth = await requireCmsMutation(req);
  if (!auth.ok) return auth.response;

  const parsedBody = await parseJsonBody(req);
  if (!parsedBody.ok) return parsedBody.response;

  try {
    const parsed = cmsSecuritySettingsSchema.safeParse(parsedBody.data);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message || "Invalid admin access fields.",
          fieldErrors: extractFieldErrors(parsed.error),
        },
        { status: 400 }
      );
    }

    const cfg = await ensureCmsAdminConfig();
    if (!verifyPassword(parsed.data.currentPassword, cfg.passwordHash)) {
      return NextResponse.json(
        {
          ok: false,
          error: "Current password is incorrect.",
          fieldErrors: { currentPassword: "Current password is incorrect." },
        },
        { status: 403 }
      );
    }

    const normalizedPath = normalizeAdminPath(parsed.data.adminPath);
    const newPassword = parsed.data.newPassword.trim();
    const nextUsername = parsed.data.username;
    const nextPasswordHash = newPassword ? hashPassword(newPassword) : cfg.passwordHash;
    const credentialsChanged = nextUsername !== cfg.username || Boolean(newPassword);
    const nextVersion = credentialsChanged ? cfg.sessionVersion + 1 : cfg.sessionVersion;

    const sql = getSql();
    await sql`
      UPDATE cms_admin_config
      SET
        admin_path = ${normalizedPath},
        username = ${nextUsername},
        password_hash = ${nextPasswordHash},
        session_version = ${nextVersion},
        updated_at = NOW()
      WHERE id = 1
    `;

    const res = NextResponse.json(
      {
        ok: true,
        adminPath: normalizedPath,
        username: nextUsername,
      },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
    attachSessionCookie(res, nextUsername, nextVersion, isHttpsRequest(req));
    return res;
  } catch (error) {
    return safeErrorResponse("Failed to update admin access settings.", error, 500);
  }
}
