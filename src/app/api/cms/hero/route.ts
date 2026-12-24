import { NextRequest, NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { requireCmsMutation, requireCmsSession } from "@/lib/auth";
import { revalidateDamiTags } from "@/lib/cache-revalidate";
import { parseJsonBody } from "@/lib/http";
import { resolveBilingualPair, slugifyText } from "@/lib/translate";
import {
  cmsCreateHeroSlideSchema,
  cmsUpdateHeroSlideSchema,
  extractFieldErrors,
} from "@/lib/validation";
import { safeErrorResponse } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireCmsSession();
  if (!auth.ok) return auth.response;

  try {
    const sql = getSql();
    const slides = await sql`
      SELECT
        id,
        slug,
        eyebrow_ko AS "eyebrowKo",
        title,
        subtitle,
        description,
        cta_label AS "ctaLabel",
        cta_href AS "ctaHref",
        storage_key AS "storageKey",
        image_url AS "imageUrl",
        image_alt AS "imageAlt",
        video_url AS "videoUrl",
        poster_url AS "posterUrl",
        sort_order AS "sortOrder",
        is_active AS "isActive"
      FROM hero_slides
      ORDER BY sort_order ASC, id ASC
    `;
    return NextResponse.json({ ok: true, slides });
  } catch (error) {
    return safeErrorResponse("Failed to load hero slides.", error, 500);
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireCmsMutation(req);
  if (!auth.ok) return auth.response;

  const parsedBody = await parseJsonBody(req);
  if (!parsedBody.ok) return parsedBody.response;

  try {
    const parsed = cmsCreateHeroSlideSchema.safeParse(parsedBody.data);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message || "Invalid hero slide data.",
          fieldErrors: extractFieldErrors(parsed.error),
        },
        { status: 400 }
      );
    }
    const d = parsed.data;
    const resolved = await resolveBilingualPair({
      english: d.title,
      korean: d.eyebrowKo,
    });
    const finalTitle = resolved.english.slice(0, 140);
    const finalEyebrowKo = resolved.korean.slice(0, 100);
    const finalSlug = d.slug || slugifyText(finalTitle, "slide");

    const sql = getSql();
    const rows = await sql`
      INSERT INTO hero_slides (
        slug, eyebrow_ko, title, subtitle, description, cta_label, cta_href,
        storage_key, image_url, image_alt, video_url, poster_url,
        sort_order, is_active, updated_at
      )
      VALUES (
        ${finalSlug}, ${finalEyebrowKo}, ${finalTitle}, ${d.subtitle || null}, ${d.description},
        ${d.ctaLabel}, ${d.ctaHref}, ${d.storageKey || null}, ${d.imageUrl},
        ${d.imageAlt}, ${d.videoUrl || null}, ${d.posterUrl || null},
        ${d.sortOrder}, ${d.isActive}, NOW()
      )
      RETURNING id, slug, title
    `;
    revalidateDamiTags(["hero", "site"]);
    return NextResponse.json(
      {
        ok: true,
        slide: { ...rows[0], title: finalTitle, eyebrowKo: finalEyebrowKo },
        autoTranslated: resolved.autoTranslated,
      },
      { status: 201 }
    );
  } catch (error) {
    return safeErrorResponse("Failed to create hero slide.", error, 500);
  }
}

export async function PATCH(req: NextRequest) {
  const auth = await requireCmsMutation(req);
  if (!auth.ok) return auth.response;

  const parsedBody = await parseJsonBody(req);
  if (!parsedBody.ok) return parsedBody.response;

  try {
    const parsed = cmsUpdateHeroSlideSchema.safeParse(parsedBody.data);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message || "Invalid hero slide update.",
          fieldErrors: extractFieldErrors(parsed.error),
        },
        { status: 400 }
      );
    }
    const d = parsed.data;
    const resolved = await resolveBilingualPair({
      english: d.title,
      korean: d.eyebrowKo,
    });
    const finalTitle = resolved.english.slice(0, 140);
    const finalEyebrowKo = resolved.korean.slice(0, 100);
    const finalSlug = d.slug || slugifyText(finalTitle, "slide");

    const sql = getSql();
    const rows = await sql`
      UPDATE hero_slides
      SET
        slug = ${finalSlug},
        eyebrow_ko = ${finalEyebrowKo},
        title = ${finalTitle},
        subtitle = ${d.subtitle || null},
        description = ${d.description},
        cta_label = ${d.ctaLabel},
        cta_href = ${d.ctaHref},
        storage_key = ${d.storageKey || null},
        image_url = ${d.imageUrl},
        image_alt = ${d.imageAlt},
        video_url = ${d.videoUrl || null},
        poster_url = ${d.posterUrl || null},
        sort_order = ${d.sortOrder},
        is_active = ${d.isActive},
        updated_at = NOW()
      WHERE id = ${d.id}
      RETURNING id, slug, title
    `;
    if (rows.length === 0) {
      return NextResponse.json({ ok: false, error: "Slide not found." }, { status: 404 });
    }
    revalidateDamiTags(["hero", "site"]);
    return NextResponse.json(
      {
        ok: true,
        slide: { ...rows[0], title: finalTitle, eyebrowKo: finalEyebrowKo },
        autoTranslated: resolved.autoTranslated,
      },
      { status: 200 }
    );
  } catch (error) {
    return safeErrorResponse("Failed to update hero slide.", error, 500);
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireCmsMutation(req);
  if (!auth.ok) return auth.response;

  try {
    const id = Number(req.nextUrl.searchParams.get("id"));
    if (!id || Number.isNaN(id)) {
      return NextResponse.json({ ok: false, error: "Valid slide `id` is required." }, { status: 400 });
    }
    const sql = getSql();
    await sql`DELETE FROM hero_slides WHERE id = ${id}`;
    revalidateDamiTags(["hero", "site"]);
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    return safeErrorResponse("Failed to delete slide.", error, 500);
  }
}
