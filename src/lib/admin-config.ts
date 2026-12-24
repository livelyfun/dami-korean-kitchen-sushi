import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { getSql } from "./db";
import {
  RESERVED_ADMIN_PREFIXES,
  normalizeAdminPath,
  validateAdminPath,
} from "./validation";

export { RESERVED_ADMIN_PREFIXES, normalizeAdminPath, validateAdminPath };

export interface CmsAdminConfigRow {
  id: number;
  adminPath: string;
  username: string;
  passwordHash: string;
  sessionVersion: number;
  updatedAt: string;
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  try {
    const keyBuf = Buffer.from(keyHex, "hex");
    const derived = scryptSync(password, salt, 64);
    if (keyBuf.length !== derived.length) return false;
    return timingSafeEqual(keyBuf, derived);
  } catch {
    return false;
  }
}

export function getEnvAdminDefaults(): {
  adminPath: string;
  username: string;
  password: string;
} {
  const pathRaw = process.env.ADMIN_PATH || "/admin";
  const checked = validateAdminPath(pathRaw);
  const adminPath = checked.ok ? checked.path : "/admin";
  const username = (process.env.ADMIN_USERNAME || "dami-admin").trim();
  const password = process.env.ADMIN_PASSWORD || "DamiAdmin#2026!";
  return { adminPath, username, password };
}

/**
 * Queries cms_admin_config directly with zero stale module-level cache so runtime
 * path / credential updates take effect immediately across all route bundles.
 */
export async function getCmsAdminConfig(): Promise<CmsAdminConfigRow | null> {
  const sql = getSql();
  const rows = await sql`
    SELECT
      id,
      admin_path AS "adminPath",
      username,
      password_hash AS "passwordHash",
      session_version AS "sessionVersion",
      updated_at::text AS "updatedAt"
    FROM cms_admin_config
    WHERE id = 1
    LIMIT 1
  `;
  if (rows.length > 0) {
    return rows[0] as CmsAdminConfigRow;
  }
  return null;
}

export async function ensureCmsAdminConfig(): Promise<CmsAdminConfigRow> {
  const existing = await getCmsAdminConfig();
  if (existing) return existing;

  const defaults = getEnvAdminDefaults();
  const passwordHash = hashPassword(defaults.password);
  const sql = getSql();
  await sql`
    INSERT INTO cms_admin_config (id, admin_path, username, password_hash, session_version, updated_at)
    VALUES (1, ${defaults.adminPath}, ${defaults.username}, ${passwordHash}, 1, NOW())
    ON CONFLICT (id) DO NOTHING
  `;
  const created = await getCmsAdminConfig();
  if (!created) {
    throw new Error("Failed to initialize cms_admin_config.");
  }
  return created;
}

export async function getEffectiveAdminPath(): Promise<string> {
  try {
    const cfg = await getCmsAdminConfig();
    if (cfg?.adminPath) {
      return normalizeAdminPath(cfg.adminPath);
    }
  } catch {
    // Table may not be migrated yet; fall back to .env
  }
  return getEnvAdminDefaults().adminPath;
}
