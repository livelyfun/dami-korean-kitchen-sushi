import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSql } from "@/lib/db";
import { requireCmsSession } from "@/lib/auth";
import { revalidateDamiTags } from "@/lib/cache-revalidate";
import { parseJsonBody } from "@/lib/http";

export const dynamic = "force-dynamic";

const reviewSchema = z.object({
  id: z.number().int().positive().optional(),
  authorName: z.string().trim().min(2).max(80),
  source: z.string().trim().min(2).max(60).default("Google Maps"),
  rating: z.coerce.number().int().min(1).max(5).default(5),
  quote: z.string().trim().min(5).max(600),
  visitType: z.string().trim().max(80).nullable().optional(),
  isFeatured: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).max(999).default(1),
});

export async function GET(req: NextRequest) {
  const auth = await requireCmsSession();
  if (!auth.ok) return auth.response;

  try {
    const sp = req.nextUrl.searchParams;
    const q = sp.get("q")?.trim().toLowerCase() || "";
    const featured = sp.get("featured") || "all";
    const page = Math.max(1, Number(sp.get("page") || 1) || 1);
    const limit = Math.min(50, Math.max(1, Number(sp.get("limit") || 10) || 10));

    const sql = getSql();
    const rows = await sql`
      SELECT
        id,
        author_name AS "authorName",
        source,
        rating,
        quote,
        visit_type AS "visitType",
        is_featured AS "isFeatured",
        sort_order AS "sortOrder"
      FROM testimonials
      ORDER BY sort_order ASC, id ASC
    `;

    const filtered = rows.filter((r) => {
      if (featured === "true" && !r.isFeatured) return false;
      if (featured === "false" && r.isFeatured) return false;
      if (q) {
        const hay = `${r.authorName} ${r.source} ${r.quote} ${r.visitType || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);
    const reviews = filtered.slice((safePage - 1) * limit, safePage * limit);

    return NextResponse.json({
      ok: true,
      reviews,
      total,
      page: safePage,
      limit,
      totalPages,
    });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Failed to load reviews" },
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
    const parsed = reviewSchema.safeParse(parsedBody.data);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message || "Invalid review payload." },
        { status: 400 }
      );
    }
    const d = parsed.data;
    const sql = getSql();
    const rows = await sql`
      INSERT INTO testimonials (author_name, source, rating, quote, visit_type, is_featured, sort_order)
      VALUES (${d.authorName}, ${d.source}, ${d.rating}, ${d.quote}, ${d.visitType || null}, ${d.isFeatured}, ${d.sortOrder})
      RETURNING id, author_name AS "authorName"
    `;
    revalidateDamiTags(["testimonials", "site"]);
    return NextResponse.json({ ok: true, review: rows[0] }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Failed to add review" },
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
    const parsed = reviewSchema.extend({ id: z.coerce.number().int().positive() }).safeParse(parsedBody.data);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message || "Invalid review update." },
        { status: 400 }
      );
    }
    const d = parsed.data;
    const sql = getSql();
    const rows = await sql`
      UPDATE testimonials
      SET
        author_name = ${d.authorName},
        source = ${d.source},
        rating = ${d.rating},
        quote = ${d.quote},
        visit_type = ${d.visitType || null},
        is_featured = ${d.isFeatured},
        sort_order = ${d.sortOrder}
      WHERE id = ${d.id}
      RETURNING id, author_name AS "authorName"
    `;
    if (rows.length === 0) {
      return NextResponse.json({ ok: false, error: "Review not found." }, { status: 404 });
    }
    revalidateDamiTags(["testimonials", "site"]);
    return NextResponse.json({ ok: true, review: rows[0] });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Failed to update review" },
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
      return NextResponse.json({ ok: false, error: "Valid review `id` is required." }, { status: 400 });
    }
    const sql = getSql();
    await sql`DELETE FROM testimonials WHERE id = ${id}`;
    revalidateDamiTags(["testimonials", "site"]);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Failed to delete review" },
      { status: 500 }
    );
  }
}
