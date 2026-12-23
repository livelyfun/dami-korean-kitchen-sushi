import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { z } from "zod";
import { getSql } from "@/lib/db";
import { parseJsonBody } from "@/lib/http";

function isValidCalendarDate(dateStr: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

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
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Select a valid reservation date.")
    .refine(isValidCalendarDate, "Select a valid calendar date."),
  reservationTime: z
    .string()
    .regex(
      /^([01]\d|2[0-3]):[0-5]\d$/,
      "Select a valid 24-hour reservation time (HH:MM)."
    ),
  seatingPreference: z
    .enum([
      "Indoor Dining",
      "Korean BBQ Table",
      "Sushi Counter",
      "Quiet Corner",
    ])
    .default("Indoor Dining"),
  specialRequests: z.string().trim().max(500).optional().default(""),
});

function generateConfirmationCode(): string {
  return `DAMI-${randomBytes(3).toString("hex").toUpperCase()}`;
}

export async function POST(req: NextRequest) {
  const parsedBody = await parseJsonBody(req);
  if (!parsedBody.ok) return parsedBody.response;

  try {
    const parsed = reservationSchema.safeParse(parsedBody.data);

    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          code: "VALIDATION_ERROR",
          error: "Validation failed",
          hint: "Check field errors in `issues`. Dates must be valid YYYY-MM-DD, times 24-hour HH:MM, partySize 1–20, and seatingPreference one of: Indoor Dining, Korean BBQ Table, Sushi Counter, Quiet Corner.",
          docs: "/openapi.json",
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
        meta: { docs: "/openapi.json", lookupUrl: `/api/reservations?code=${confirmationCode}` },
      },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        code: "RESERVATION_CREATE_FAILED",
        error:
          error instanceof Error
            ? error.message
            : "Could not create reservation.",
        hint: "Retry the request or book directly by phone at +40 770 282 015.",
        docs: "/openapi.json",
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
        {
          ok: false,
          code: "MISSING_CODE",
          error: "Query parameter `code` is required.",
          hint: "Pass ?code=DAMI-XXXXXX (returned by POST /api/reservations).",
          docs: "/openapi.json",
        },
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
        {
          ok: false,
          code: "RESERVATION_NOT_FOUND",
          error: "Reservation not found.",
          hint: "Verify the 6-character hex confirmation code (format DAMI-XXXXXX) or call +40 770 282 015 for assistance.",
          docs: "/openapi.json",
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { ok: true, reservation: rows[0] },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        code: "LOOKUP_FAILED",
        error: error instanceof Error ? error.message : "Lookup failed.",
        hint: "Retry shortly or verify service status at GET /api/health.",
        docs: "/openapi.json",
      },
      { status: 500 }
    );
  }
}
