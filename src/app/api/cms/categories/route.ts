import { NextRequest, NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { requireCmsMutation, requireCmsSession } from "@/lib/auth";
import { revalidateDamiTags } from "@/lib/cache-revalidate";
import { parseJsonBody } from "@/lib/http";
import { resolveBilingualPair, slugifyText } from "@/lib/translate";
import {
  cmsCreateCategorySchema,
  cmsUpdateCategorySchema,
  extractFieldErrors,
} from "@/lib/validation";
import { safeErrorResponse } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = await requireCmsSession();
  if (!auth.ok) return auth.response;

  try {
    const sp = req.nextUrl.searchParams;
    const q = sp.get("q")?.trim().toLowerCase() || "";
    const active = sp.get("active") || "all";
    const page = Math.max(1, Number(sp.get("page") || 1) || 1);
    const limit = Math.min(50, Math.max(1, Number(sp.get("limit") || 10) || 10));

    const sql = getSql();
    const rows = await sql`
      SELECT
        mc.id,
        mc.slug,
        mc.name,
        mc.name_ko AS "nameKo",
        mc.description,
        mc.sort_order AS "sortOrder",
        mc.is_active AS "isActive",
        COUNT(mi.id)::int AS "itemCount"
      FROM menu_categories mc
      LEFT JOIN menu_items mi ON mi.category_id = mc.id
      GROUP BY mc.id
      ORDER BY mc.sort_order ASC, mc.id ASC
    `;

    const filtered = rows.filter((r) => {
      if (active === "true" && !r.isActive) return false;
      if (active === "false" && r.isActive) return false;
      if (q) {
        const hay = `${r.name} ${r.nameKo} ${r.slug} ${r.description || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);
    const categories = filtered.slice((safePage - 1) * limit, safePage * limit);

    return NextResponse.json({
      ok: true,
      categories,
      allCategories: rows.map((r) => ({ id: r.id, slug: r.slug, name: r.name })),
      total,
      page: safePage,
      limit,
      totalPages,
    });
  } catch (error) {
    return safeErrorResponse("Failed to load categories.", error, 500);
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireCmsMutation(req);
  if (!auth.ok) return auth.response;

  const parsedBody = await parseJsonBody(req);
  if (!parsedBody.ok) return parsedBody.response;

  try {
    const parsed = cmsCreateCategorySchema.safeParse(parsedBody.data);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message || "Invalid category data.",
          fieldErrors: extractFieldErrors(parsed.error),
        },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const resolved = await resolveBilingualPair({
      english: d.name,
      korean: d.nameKo,
    });
    const finalName = resolved.english.slice(0, 100);
    const finalNameKo = resolved.korean.slice(0, 80);
    const finalSlug = d.slug || slugifyText(finalName, "category");

    const sql = getSql();
    const rows = await sql`
      INSERT INTO menu_categories (slug, name, name_ko, description, sort_order, is_active, updated_at)
      VALUES (${finalSlug}, ${finalName}, ${finalNameKo}, ${d.description || null}, ${d.sortOrder}, ${d.isActive}, NOW())
      RETURNING id, slug, name
    `;

    revalidateDamiTags(["menu", "site"]);
    return NextResponse.json(
      {
        ok: true,
        category: { ...rows[0], name: finalName, nameKo: finalNameKo },
        autoTranslated: resolved.autoTranslated,
      },
      { status: 201 }
    );
  } catch (error) {
    return safeErrorResponse("Failed to create category.", error, 500);
  }
}

export async function PATCH(req: NextRequest) {
  const auth = await requireCmsMutation(req);
  if (!auth.ok) return auth.response;

  const parsedBody = await parseJsonBody(req);
  if (!parsedBody.ok) return parsedBody.response;

  try {
    const parsed = cmsUpdateCategorySchema.safeParse(parsedBody.data);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message || "Invalid category update.",
          fieldErrors: extractFieldErrors(parsed.error),
        },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const resolved = await resolveBilingualPair({
      english: d.name,
      korean: d.nameKo,
    });
    const finalName = resolved.english.slice(0, 100);
    const finalNameKo = resolved.korean.slice(0, 80);
    const finalSlug = d.slug || slugifyText(finalName, "category");

    const sql = getSql();
    const rows = await sql`
      UPDATE menu_categories
      SET
        slug = ${finalSlug},
        name = ${finalName},
        name_ko = ${finalNameKo},
        description = ${d.description || null},
        sort_order = ${d.sortOrder},
        is_active = ${d.isActive},
        updated_at = NOW()
      WHERE id = ${d.id}
      RETURNING id, slug, name
    `;

    if (rows.length === 0) {
      return NextResponse.json({ ok: false, error: "Category not found." }, { status: 404 });
    }

    revalidateDamiTags(["menu", "site"]);
    return NextResponse.json(
      {
        ok: true,
        category: { ...rows[0], name: finalName, nameKo: finalNameKo },
        autoTranslated: resolved.autoTranslated,
      },
      { status: 200 }
    );
  } catch (error) {
    return safeErrorResponse("Failed to update category.", error, 500);
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireCmsMutation(req);
  if (!auth.ok) return auth.response;

  try {
    const id = Number(req.nextUrl.searchParams.get("id"));
    if (!id || Number.isNaN(id)) {
      return NextResponse.json({ ok: false, error: "Valid category `id` is required." }, { status: 400 });
    }
    const sql = getSql();
    await sql`DELETE FROM menu_categories WHERE id = ${id}`;
    revalidateDamiTags(["menu", "site"]);
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    return safeErrorResponse("Failed to delete category.", error, 500);
  }
}
