import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSql } from "@/lib/db";
import { requireCmsSession } from "@/lib/auth";
import { revalidateDamiTags } from "@/lib/cache-revalidate";
import { parseJsonBody } from "@/lib/http";

export const dynamic = "force-dynamic";

const heroSlideSchema = z.object({
  id: z.number().int().positive().optional(),
  slug: z.string().trim().min(2).max(80).regex(/^[a-z0-9-]+$/),
  eyebrowKo: z.string().trim().min(1).max(100),
  title: z.string().trim().min(2).max(140),
  subtitle: z.string().trim().max(120).nullable().optional(),
  description: z.string().trim().min(5).max(500),
  ctaLabel: z.string().trim().min(2).max(60),
  ctaHref: z.string().trim().min(1).max(120),
  cloudinaryPublicId: z.string().trim().nullable().optional(),
  imageUrl: z.string().trim().min(1),
  imageAlt: z.string().trim().min(2).max(240),
  videoUrl: z.string().trim().nullable().optional(),
  posterUrl: z.string().trim().nullable().optional(),
  sortOrder: z.coerce.number().int().min(0).max(999).default(1),
  isActive: z.boolean().default(true),
});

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
        cloudinary_public_id AS "cloudinaryPublicId",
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
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Failed to load hero slides" },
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
    const parsed = heroSlideSchema.safeParse(parsedBody.data);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message || "Invalid hero slide data." },
        { status: 400 }
      );
    }
    const d = parsed.data;
    const sql = getSql();
    const rows = await sql`
      INSERT INTO hero_slides (
        slug, eyebrow_ko, title, subtitle, description, cta_label, cta_href,
        cloudinary_public_id, image_url, image_alt, video_url, poster_url,
        sort_order, is_active, updated_at
      )
      VALUES (
        ${d.slug}, ${d.eyebrowKo}, ${d.title}, ${d.subtitle || null}, ${d.description},
        ${d.ctaLabel}, ${d.ctaHref}, ${d.cloudinaryPublicId || null}, ${d.imageUrl},
        ${d.imageAlt}, ${d.videoUrl || null}, ${d.posterUrl || null},
        ${d.sortOrder}, ${d.isActive}, NOW()
      )
      RETURNING id, slug, title
    `;
    revalidateDamiTags(["hero", "site"]);
    return NextResponse.json({ ok: true, slide: rows[0] }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Failed to create hero slide" },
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
    const parsed = heroSlideSchema.extend({ id: z.coerce.number().int().positive() }).safeParse(parsedBody.data);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message || "Invalid hero slide update." },
        { status: 400 }
      );
    }
    const d = parsed.data;
    const sql = getSql();
    const rows = await sql`
      UPDATE hero_slides
      SET
        slug = ${d.slug},
        eyebrow_ko = ${d.eyebrowKo},
        title = ${d.title},
        subtitle = ${d.subtitle || null},
        description = ${d.description},
        cta_label = ${d.ctaLabel},
        cta_href = ${d.ctaHref},
        cloudinary_public_id = ${d.cloudinaryPublicId || null},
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
    return NextResponse.json({ ok: true, slide: rows[0] }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Failed to update hero slide" },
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
      return NextResponse.json({ ok: false, error: "Valid slide `id` is required." }, { status: 400 });
    }
    const sql = getSql();
    await sql`DELETE FROM hero_slides WHERE id = ${id}`;
    revalidateDamiTags(["hero", "site"]);
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Failed to delete slide" },
      { status: 500 }
    );
  }
}
