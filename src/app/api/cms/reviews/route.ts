import { NextRequest, NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { requireCmsMutation, requireCmsSession } from "@/lib/auth";
import { revalidateDamiTags } from "@/lib/cache-revalidate";
import { parseJsonBody } from "@/lib/http";
import {
  cmsReviewSchema,
  cmsUpdateReviewSchema,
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
    return safeErrorResponse("Failed to load reviews.", error, 500);
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireCmsMutation(req);
  if (!auth.ok) return auth.response;

  const parsedBody = await parseJsonBody(req);
  if (!parsedBody.ok) return parsedBody.response;

  try {
    const parsed = cmsReviewSchema.safeParse(parsedBody.data);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message || "Invalid review payload.",
          fieldErrors: extractFieldErrors(parsed.error),
        },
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
    return safeErrorResponse("Failed to add review.", error, 500);
  }
}

export async function PATCH(req: NextRequest) {
  const auth = await requireCmsMutation(req);
  if (!auth.ok) return auth.response;

  const parsedBody = await parseJsonBody(req);
  if (!parsedBody.ok) return parsedBody.response;

  try {
    const parsed = cmsUpdateReviewSchema.safeParse(parsedBody.data);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message || "Invalid review update.",
          fieldErrors: extractFieldErrors(parsed.error),
        },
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
    return safeErrorResponse("Failed to update review.", error, 500);
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireCmsMutation(req);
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
    return safeErrorResponse("Failed to delete review.", error, 500);
  }
}
