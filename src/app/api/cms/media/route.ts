import { NextRequest, NextResponse } from "next/server";
import { deleteObjectFromS3, isAwsMediaConfigured } from "@/lib/aws-media";
import { getSql } from "@/lib/db";
import { requireCmsMutation, requireCmsSession } from "@/lib/auth";
import { safeErrorResponse } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = await requireCmsSession();
  if (!auth.ok) return auth.response;

  try {
    const sp = req.nextUrl.searchParams;
    const q = sp.get("q")?.trim().toLowerCase() || "";
    const page = Math.max(1, Number(sp.get("page") || 1) || 1);
    const limit = Math.min(50, Math.max(1, Number(sp.get("limit") || 12) || 12));

    const sql = getSql();
    const rows = await sql`
      SELECT
        id,
        storage_key AS "storageKey",
        secure_url AS "secureUrl",
        width,
        height,
        format,
        alt_text AS "altText",
        folder,
        created_at::text AS "createdAt"
      FROM media_assets
      ORDER BY created_at DESC, id DESC
    `;

    const filtered = rows.filter((r) => {
      if (!q) return true;
      const hay = `${r.storageKey} ${r.altText} ${r.folder} ${r.format || ""}`.toLowerCase();
      return hay.includes(q);
    });

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);
    const assets = filtered.slice((safePage - 1) * limit, safePage * limit);

    return NextResponse.json({
      ok: true,
      assets,
      total,
      page: safePage,
      limit,
      totalPages,
    });
  } catch (error) {
    return safeErrorResponse("Failed to load media library.", error, 500);
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireCmsMutation(req);
  if (!auth.ok) return auth.response;

  try {
    const id = Number(req.nextUrl.searchParams.get("id"));
    if (!id || Number.isNaN(id)) {
      return NextResponse.json(
        { ok: false, error: "Valid asset `id` is required." },
        { status: 400 }
      );
    }
    const sql = getSql();
    const existing = await sql`
      SELECT storage_key AS "storageKey"
      FROM media_assets
      WHERE id = ${id}
      LIMIT 1
    `;
    const storageKey =
      typeof existing[0]?.storageKey === "string" ? existing[0].storageKey : null;

    await sql`DELETE FROM media_assets WHERE id = ${id}`;

    if (storageKey && storageKey.startsWith("dami/") && isAwsMediaConfigured()) {
      try {
        await deleteObjectFromS3(storageKey);
      } catch (err) {
        console.error(`[dami-media] Failed to delete S3 object ${storageKey}:`, err);
      }
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    return safeErrorResponse("Failed to delete asset record.", error, 500);
  }
}
