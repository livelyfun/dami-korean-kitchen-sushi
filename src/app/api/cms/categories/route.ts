import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSql } from "@/lib/db";
import { requireCmsSession } from "@/lib/auth";
import { revalidateDamiTags } from "@/lib/cache-revalidate";
import { parseJsonBody } from "@/lib/http";

export const dynamic = "force-dynamic";

const categorySchema = z.object({
  id: z.number().int().positive().optional(),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(64)
    .regex(/^[a-z0-9-]+$/, "Slug must contain only lowercase letters, numbers, and hyphens."),
  name: z.string().trim().min(2).max(100),
  nameKo: z.string().trim().min(1).max(80),
  description: z.string().trim().max(400).nullable().optional(),
  sortOrder: z.coerce.number().int().min(0).max(999).default(1),
  isActive: z.boolean().default(true),
});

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
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Failed to load categories" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireCmsSession();
  if (!auth.ok) return auth.response;

  const parsedBody = await parseJsonBody(req);
  if (!parsedBody.ok) return parsedBody.response;

  try {
    const parsed = categorySchema.safeParse(parsedBody.data);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message || "Invalid category data." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const sql = getSql();
    const rows = await sql`
      INSERT INTO menu_categories (slug, name, name_ko, description, sort_order, is_active, updated_at)
      VALUES (${d.slug}, ${d.name}, ${d.nameKo}, ${d.description || null}, ${d.sortOrder}, ${d.isActive}, NOW())
      RETURNING id, slug, name
    `;

    revalidateDamiTags(["menu", "site"]);
    return NextResponse.json({ ok: true, category: rows[0] }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Failed to create category" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  const auth = await requireCmsSession();
  if (!auth.ok) return auth.response;

  const parsedBody = await parseJsonBody(req);
  if (!parsedBody.ok) return parsedBody.response;

  try {
    const parsed = categorySchema.extend({ id: z.coerce.number().int().positive() }).safeParse(parsedBody.data);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message || "Invalid category update." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const sql = getSql();
    const rows = await sql`
      UPDATE menu_categories
      SET
        slug = ${d.slug},
        name = ${d.name},
        name_ko = ${d.nameKo},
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
    return NextResponse.json({ ok: true, category: rows[0] }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Failed to update category" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireCmsSession();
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
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Failed to delete category" },
      { status: 500 }
    );
  }
}
