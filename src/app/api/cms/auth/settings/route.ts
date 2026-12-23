import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSql } from "@/lib/db";
import {
  ensureCmsAdminConfig,
  hashPassword,
  validateAdminPath,
  verifyPassword,
} from "@/lib/admin-config";
import { attachSessionCookie, isHttpsRequest, requireCmsSession } from "@/lib/auth";
import { parseJsonBody } from "@/lib/http";

const updateSettingsSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required to save security changes."),
  adminPath: z.string().trim().min(2).max(64),
  username: z.string().trim().min(2, "Username must be at least 2 characters.").max(48),
  newPassword: z.string().optional().default(""),
});

export async function PATCH(req: NextRequest) {
  const auth = await requireCmsSession();
  if (!auth.ok) return auth.response;

  const parsedBody = await parseJsonBody(req);
  if (!parsedBody.ok) return parsedBody.response;

  try {
    const parsed = updateSettingsSchema.safeParse(parsedBody.data);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message || "Invalid admin access fields.",
        },
        { status: 400 }
      );
    }

    const cfg = await ensureCmsAdminConfig();
    if (!verifyPassword(parsed.data.currentPassword, cfg.passwordHash)) {
      return NextResponse.json(
        { ok: false, error: "Current password is incorrect." },
        { status: 403 }
      );
    }

    const pathCheck = validateAdminPath(parsed.data.adminPath);
    if (!pathCheck.ok) {
      return NextResponse.json({ ok: false, error: pathCheck.error }, { status: 400 });
    }

    const newPassword = parsed.data.newPassword.trim();
    if (newPassword.length > 0 && newPassword.length < 8) {
      return NextResponse.json(
        { ok: false, error: "New password must be at least 8 characters long." },
        { status: 400 }
      );
    }

    const nextUsername = parsed.data.username;
    const nextPasswordHash = newPassword ? hashPassword(newPassword) : cfg.passwordHash;
    const credentialsChanged = nextUsername !== cfg.username || Boolean(newPassword);
    const nextVersion = credentialsChanged ? cfg.sessionVersion + 1 : cfg.sessionVersion;

    const sql = getSql();
    await sql`
      UPDATE cms_admin_config
      SET
        admin_path = ${pathCheck.path},
        username = ${nextUsername},
        password_hash = ${nextPasswordHash},
        session_version = ${nextVersion},
        updated_at = NOW()
      WHERE id = 1
    `;

    const res = NextResponse.json(
      {
        ok: true,
        adminPath: pathCheck.path,
        username: nextUsername,
      },
      { status: 200 }
    );
    attachSessionCookie(res, nextUsername, nextVersion, isHttpsRequest(req));
    return res;
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "Failed to update admin access settings.",
      },
      { status: 500 }
    );
  }
}
