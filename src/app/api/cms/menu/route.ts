import { NextRequest, NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { requireCmsMutation, requireCmsSession } from "@/lib/auth";
import { revalidateDamiTags } from "@/lib/cache-revalidate";
import { parseJsonBody } from "@/lib/http";
import { resolveBilingualPair, slugifyText } from "@/lib/translate";
import {
  cmsCreateMenuItemSchema,
  cmsUpdateMenuItemSchema,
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
        mi.storage_key AS "storageKey",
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
    return safeErrorResponse("Failed to load menu items.", error, 500);
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireCmsMutation(req);
  if (!auth.ok) return auth.response;

  const parsedBody = await parseJsonBody(req);
  if (!parsedBody.ok) return parsedBody.response;

  try {
    const parsed = cmsCreateMenuItemSchema.safeParse(parsedBody.data);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message || "Invalid dish data.",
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
    const finalName = resolved.english.slice(0, 120);
    const finalNameKo = resolved.korean.slice(0, 80);
    const finalSlug = d.slug || slugifyText(finalName, "dish");

    const sql = getSql();
    const rows = await sql`
      INSERT INTO menu_items (
        category_id, slug, name, name_ko, description, price_ron, weight_grams,
        spice_level, dietary_tags, is_signature, is_available,
        storage_key, image_url, image_alt, sort_order, updated_at
      )
      VALUES (
        ${d.categoryId}, ${finalSlug}, ${finalName}, ${finalNameKo}, ${d.description},
        ${d.priceRon}, ${d.weightGrams ?? null}, ${d.spiceLevel}, ${d.dietaryTags},
        ${d.isSignature}, ${d.isAvailable},
        ${d.storageKey || null}, ${d.imageUrl || null}, ${d.imageAlt || null},
        ${d.sortOrder}, NOW()
      )
      RETURNING id, slug, name
    `;

    revalidateDamiTags(["menu", "site"]);
    return NextResponse.json(
      {
        ok: true,
        item: { ...rows[0], name: finalName, nameKo: finalNameKo },
        autoTranslated: resolved.autoTranslated,
      },
      { status: 201 }
    );
  } catch (error) {
    return safeErrorResponse("Failed to create menu item.", error, 500);
  }
}

export async function PATCH(req: NextRequest) {
  const auth = await requireCmsMutation(req);
  if (!auth.ok) return auth.response;

  const parsedBody = await parseJsonBody(req);
  if (!parsedBody.ok) return parsedBody.response;

  try {
    const parsed = cmsUpdateMenuItemSchema.safeParse(parsedBody.data);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message || "Invalid dish update payload.",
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
    const finalName = resolved.english.slice(0, 120);
    const finalNameKo = resolved.korean.slice(0, 80);
    const finalSlug = d.slug || slugifyText(finalName, "dish");

    const sql = getSql();
    const rows = await sql`
      UPDATE menu_items
      SET
        category_id = ${d.categoryId},
        slug = ${finalSlug},
        name = ${finalName},
        name_ko = ${finalNameKo},
        description = ${d.description},
        price_ron = ${d.priceRon},
        weight_grams = ${d.weightGrams ?? null},
        spice_level = ${d.spiceLevel},
        dietary_tags = ${d.dietaryTags},
        is_signature = ${d.isSignature},
        is_available = ${d.isAvailable},
        storage_key = ${d.storageKey || null},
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
    return NextResponse.json(
      {
        ok: true,
        item: { ...rows[0], name: finalName, nameKo: finalNameKo },
        autoTranslated: resolved.autoTranslated,
      },
      { status: 200 }
    );
  } catch (error) {
    return safeErrorResponse("Failed to update dish.", error, 500);
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireCmsMutation(req);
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
    return safeErrorResponse("Failed to delete dish.", error, 500);
  }
}
