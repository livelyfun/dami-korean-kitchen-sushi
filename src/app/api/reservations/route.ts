import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { z } from "zod";
import { getSql } from "@/lib/db";

const reservationSchema = z.object({
  guestName: z.string().trim().min(2, "Please enter your full name.").max(100),
  guestEmail: z.string().trim().email("Enter a valid email address."),
  guestPhone: z
    .string()
    .trim()
    .min(6, "Enter a valid phone number.")
    .max(30),
  partySize: z.coerce
    .number()
    .int()
    .min(1, "Party size must be at least 1 guest.")
    .max(20, "For parties over 20 guests, please call +40 770 282 015."),
  reservationDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Select a valid reservation date."),
  reservationTime: z
    .string()
    .regex(/^\d{2}:\d{2}$/, "Select a valid reservation time."),
  seatingPreference: z
    .enum(["Indoor Dining", "Korean BBQ Table", "Sushi Counter", "Quiet Corner"])
    .default("Indoor Dining"),
  specialRequests: z.string().trim().max(500).optional().default(""),
});

function generateConfirmationCode(): string {
  return `DAMI-${randomBytes(3).toString("hex").toUpperCase()}`;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = reservationSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: "Validation failed",
          issues: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const confirmationCode = generateConfirmationCode();
    const sql = getSql();

    const rows = await sql`
      INSERT INTO reservations (
        confirmation_code,
        guest_name,
        guest_email,
        guest_phone,
        party_size,
        reservation_date,
        reservation_time,
        seating_preference,
        special_requests,
        status
      )
      VALUES (
        ${confirmationCode},
        ${data.guestName},
        ${data.guestEmail},
        ${data.guestPhone},
        ${data.partySize},
        ${data.reservationDate}::date,
        ${data.reservationTime},
        ${data.seatingPreference},
        ${data.specialRequests || null},
        'confirmed'
      )
      RETURNING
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
        created_at AS "createdAt"
    `;

    return NextResponse.json(
      {
        ok: true,
        reservation: rows[0],
      },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error
            ? error.message
            : "Could not create reservation.",
      },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    const code = req.nextUrl.searchParams.get("code")?.trim().toUpperCase();
    if (!code) {
      return NextResponse.json(
        { ok: false, error: "Query parameter `code` is required." },
        { status: 400 }
      );
    }

    const sql = getSql();
    const rows = await sql`
      SELECT
        confirmation_code AS "confirmationCode",
        guest_name AS "guestName",
        party_size AS "partySize",
        reservation_date::text AS "reservationDate",
        reservation_time AS "reservationTime",
        seating_preference AS "seatingPreference",
        status,
        created_at AS "createdAt"
      FROM reservations
      WHERE confirmation_code = ${code}
      LIMIT 1
    `;

    if (rows.length === 0) {
      return NextResponse.json(
        { ok: false, error: "Reservation not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true, reservation: rows[0] }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "Lookup failed.",
      },
      { status: 500 }
    );
  }
}
