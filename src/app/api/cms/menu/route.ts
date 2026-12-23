import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSql } from "@/lib/db";
import { requireCmsSession } from "@/lib/auth";
import { revalidateDamiTags } from "@/lib/cache-revalidate";
import { parseJsonBody } from "@/lib/http";

export const dynamic = "force-dynamic";

const menuItemSchema = z.object({
  id: z.number().int().positive().optional(),
  categoryId: z.coerce.number().int().positive(),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/, "Slug must contain only lowercase letters, numbers, and hyphens."),
  name: z.string().trim().min(2).max(120),
  nameKo: z.string().trim().min(1).max(80),
  description: z.string().trim().min(5).max(500),
  priceRon: z.coerce.number().positive().max(9999),
  weightGrams: z.coerce.number().int().positive().max(5000).nullable().optional(),
  spiceLevel: z.coerce.number().int().min(0).max(3).default(0),
  dietaryTags: z.array(z.string().trim().min(1)).default([]),
  isSignature: z.boolean().default(false),
  isAvailable: z.boolean().default(true),
  cloudinaryPublicId: z.string().trim().nullable().optional(),
  imageUrl: z.string().trim().nullable().optional(),
  imageAlt: z.string().trim().nullable().optional(),
  sortOrder: z.coerce.number().int().min(0).max(999).default(10),
});

export async function GET(req: NextRequest) {
  const auth = await requireCmsSession();
  if (!auth.ok) return auth.response;

  try {
    const sp = req.nextUrl.searchParams;
    const q = sp.get("q")?.trim().toLowerCase() || "";
    const category = sp.get("category") || "all";
    const dietary = sp.get("dietary") || "all";
    const signature = sp.get("signature") || "all";
    const available = sp.get("available") || "all";
    const page = Math.max(1, Number(sp.get("page") || 1) || 1);
    const limit = Math.min(50, Math.max(1, Number(sp.get("limit") || 10) || 10));

    const sql = getSql();
    const rows = await sql`
      SELECT
        mi.id,
        mi.category_id AS "categoryId",
        mc.slug AS "categorySlug",
        mc.name AS "categoryName",
        mi.slug,
        mi.name,
        mi.name_ko AS "nameKo",
        mi.description,
        mi.price_ron::float8 AS "priceRon",
        mi.weight_grams AS "weightGrams",
        mi.spice_level AS "spiceLevel",
        mi.dietary_tags AS "dietaryTags",
        mi.is_signature AS "isSignature",
        mi.is_available AS "isAvailable",
        mi.cloudinary_public_id AS "cloudinaryPublicId",
        mi.image_url AS "imageUrl",
        mi.image_alt AS "imageAlt",
        mi.sort_order AS "sortOrder"
      FROM menu_items mi
      INNER JOIN menu_categories mc ON mc.id = mi.category_id
      ORDER BY mc.sort_order ASC, mi.sort_order ASC, mi.id ASC
    `;

    const filtered = rows.filter((row) => {
      if (category !== "all" && row.categorySlug !== category) return false;
      if (signature === "true" && !row.isSignature) return false;
      if (signature === "false" && row.isSignature) return false;
      if (available === "true" && !row.isAvailable) return false;
      if (available === "false" && row.isAvailable) return false;
      if (
        dietary !== "all" &&
        !(row.dietaryTags as string[]).some((t) =>
          t.toLowerCase().includes(dietary.toLowerCase())
        )
      ) {
        return false;
      }
      if (q) {
        const hay = `${row.name} ${row.nameKo} ${row.description} ${row.slug} ${row.categoryName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);
    const items = filtered.slice((safePage - 1) * limit, safePage * limit);

    return NextResponse.json({
      ok: true,
      items,
      total,
      page: safePage,
      limit,
      totalPages,
    });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Failed to load menu items" },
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
    const parsed = menuItemSchema.safeParse(parsedBody.data);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message || "Invalid dish data." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const sql = getSql();
    const rows = await sql`
      INSERT INTO menu_items (
        category_id, slug, name, name_ko, description, price_ron, weight_grams,
        spice_level, dietary_tags, is_signature, is_available,
        cloudinary_public_id, image_url, image_alt, sort_order, updated_at
      )
      VALUES (
        ${d.categoryId}, ${d.slug}, ${d.name}, ${d.nameKo}, ${d.description},
        ${d.priceRon}, ${d.weightGrams ?? null}, ${d.spiceLevel}, ${d.dietaryTags},
        ${d.isSignature}, ${d.isAvailable},
        ${d.cloudinaryPublicId || null}, ${d.imageUrl || null}, ${d.imageAlt || null},
        ${d.sortOrder}, NOW()
      )
      RETURNING id, slug, name
    `;

    revalidateDamiTags(["menu", "site"]);
    return NextResponse.json({ ok: true, item: rows[0] }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Failed to create menu item" },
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
    const parsed = menuItemSchema.extend({ id: z.coerce.number().int().positive() }).safeParse(parsedBody.data);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message || "Invalid dish update payload." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const sql = getSql();
    const rows = await sql`
      UPDATE menu_items
      SET
        category_id = ${d.categoryId},
        slug = ${d.slug},
        name = ${d.name},
        name_ko = ${d.nameKo},
        description = ${d.description},
        price_ron = ${d.priceRon},
        weight_grams = ${d.weightGrams ?? null},
        spice_level = ${d.spiceLevel},
        dietary_tags = ${d.dietaryTags},
        is_signature = ${d.isSignature},
        is_available = ${d.isAvailable},
        cloudinary_public_id = ${d.cloudinaryPublicId || null},
        image_url = ${d.imageUrl || null},
        image_alt = ${d.imageAlt || null},
        sort_order = ${d.sortOrder},
        updated_at = NOW()
      WHERE id = ${d.id}
      RETURNING id, slug, name
    `;

    if (rows.length === 0) {
      return NextResponse.json({ ok: false, error: "Dish not found." }, { status: 404 });
    }

    revalidateDamiTags(["menu", "site"]);
    return NextResponse.json({ ok: true, item: rows[0] }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Failed to update dish" },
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
      return NextResponse.json({ ok: false, error: "Valid dish `id` is required." }, { status: 400 });
    }

    const sql = getSql();
    await sql`DELETE FROM menu_items WHERE id = ${id}`;
    revalidateDamiTags(["menu", "site"]);
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Failed to delete dish" },
      { status: 500 }
    );
  }
}
