import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSql } from "@/lib/db";
import { requireCmsSession } from "@/lib/auth";
import { parseJsonBody } from "@/lib/http";

export const dynamic = "force-dynamic";

const patchReservationSchema = z.object({
  id: z.coerce.number().int().positive(),
  status: z.enum(["confirmed", "seated", "completed", "cancelled"]),
});

export async function GET(req: NextRequest) {
  const auth = await requireCmsSession();
  if (!auth.ok) return auth.response;

  try {
    const sp = req.nextUrl.searchParams;
    const status = sp.get("status") || "all";
    const date = sp.get("date") || "";
    const q = sp.get("q")?.trim().toLowerCase() || "";
    const page = Math.max(1, Number(sp.get("page") || 1) || 1);
    const limit = Math.min(50, Math.max(1, Number(sp.get("limit") || 10) || 10));

    const sql = getSql();
    const rows = await sql`
      SELECT
        id,
        confirmation_code AS "confirmationCode",
        guest_name AS "guestName",
        guest_email AS "guestEmail",
        guest_phone AS "guestPhone",
        party_size AS "partySize",
        reservation_date::text AS "reservationDate",
        reservation_time AS "reservationTime",
        seating_preference AS "seatingPreference",
        special_requests AS "specialRequests",
        status,
        created_at::text AS "createdAt"
      FROM reservations
      ORDER BY reservation_date DESC, reservation_time DESC, created_at DESC
    `;

    const filtered = rows.filter((r) => {
      if (status !== "all" && r.status !== status) return false;
      if (date && r.reservationDate !== date) return false;
      if (q) {
        const hay = `${r.confirmationCode} ${r.guestName} ${r.guestEmail} ${r.guestPhone} ${r.seatingPreference}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);
    const reservations = filtered.slice((safePage - 1) * limit, safePage * limit);

    return NextResponse.json({
      ok: true,
      reservations,
      total,
      page: safePage,
      limit,
      totalPages,
    });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Failed to load reservations" },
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
    const parsed = patchReservationSchema.safeParse(parsedBody.data);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message || "Invalid reservation update." },
        { status: 400 }
      );
    }

    const sql = getSql();
    const rows = await sql`
      UPDATE reservations
      SET status = ${parsed.data.status}
      WHERE id = ${parsed.data.id}
      RETURNING id, confirmation_code AS "confirmationCode", status
    `;
    if (rows.length === 0) {
      return NextResponse.json({ ok: false, error: "Reservation not found." }, { status: 404 });
    }
    return NextResponse.json({ ok: true, reservation: rows[0] });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Failed to update reservation" },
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
      return NextResponse.json({ ok: false, error: "Valid reservation `id` is required." }, { status: 400 });
    }
    const sql = getSql();
    await sql`DELETE FROM reservations WHERE id = ${id}`;
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Failed to delete reservation" },
      { status: 500 }
    );
  }
}
