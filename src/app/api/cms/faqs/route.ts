import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSql } from "@/lib/db";
import { requireCmsSession } from "@/lib/auth";
import { revalidateDamiTags } from "@/lib/cache-revalidate";
import { parseJsonBody } from "@/lib/http";

export const dynamic = "force-dynamic";

const faqSchema = z.object({
  id: z.number().int().positive().optional(),
  question: z.string().trim().min(5).max(240),
  answer: z.string().trim().min(5).max(1000),
  category: z.string().trim().min(2).max(48).default("general"),
  sortOrder: z.coerce.number().int().min(0).max(999).default(1),
  isActive: z.boolean().default(true),
});

export async function GET(req: NextRequest) {
  const auth = await requireCmsSession();
  if (!auth.ok) return auth.response;

  try {
    const sp = req.nextUrl.searchParams;
    const q = sp.get("q")?.trim().toLowerCase() || "";
    const category = sp.get("category") || "all";
    const page = Math.max(1, Number(sp.get("page") || 1) || 1);
    const limit = Math.min(50, Math.max(1, Number(sp.get("limit") || 10) || 10));

    const sql = getSql();
    const rows = await sql`
      SELECT
        id,
        question,
        answer,
        category,
        sort_order AS "sortOrder",
        is_active AS "isActive"
      FROM faqs
      ORDER BY sort_order ASC, id ASC
    `;

    const filtered = rows.filter((r) => {
      if (category !== "all" && r.category !== category) return false;
      if (q) {
        const hay = `${r.question} ${r.answer} ${r.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);
    const faqs = filtered.slice((safePage - 1) * limit, safePage * limit);

    return NextResponse.json({
      ok: true,
      faqs,
      total,
      page: safePage,
      limit,
      totalPages,
    });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Failed to load FAQs" },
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
    const parsed = faqSchema.safeParse(parsedBody.data);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message || "Invalid FAQ payload." },
        { status: 400 }
      );
    }
    const d = parsed.data;
    const sql = getSql();
    const rows = await sql`
      INSERT INTO faqs (question, answer, category, sort_order, is_active)
      VALUES (${d.question}, ${d.answer}, ${d.category}, ${d.sortOrder}, ${d.isActive})
      RETURNING id, question
    `;
    revalidateDamiTags(["faqs", "site"]);
    return NextResponse.json({ ok: true, faq: rows[0] }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Failed to create FAQ" },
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
    const parsed = faqSchema.extend({ id: z.coerce.number().int().positive() }).safeParse(parsedBody.data);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message || "Invalid FAQ update." },
        { status: 400 }
      );
    }
    const d = parsed.data;
    const sql = getSql();
    const rows = await sql`
      UPDATE faqs
      SET
        question = ${d.question},
        answer = ${d.answer},
        category = ${d.category},
        sort_order = ${d.sortOrder},
        is_active = ${d.isActive}
      WHERE id = ${d.id}
      RETURNING id, question
    `;
    if (rows.length === 0) {
      return NextResponse.json({ ok: false, error: "FAQ not found." }, { status: 404 });
    }
    revalidateDamiTags(["faqs", "site"]);
    return NextResponse.json({ ok: true, faq: rows[0] });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Failed to update FAQ" },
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
      return NextResponse.json({ ok: false, error: "Valid FAQ `id` is required." }, { status: 400 });
    }
    const sql = getSql();
    await sql`DELETE FROM faqs WHERE id = ${id}`;
    revalidateDamiTags(["faqs", "site"]);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Failed to delete FAQ" },
      { status: 500 }
    );
  }
}
