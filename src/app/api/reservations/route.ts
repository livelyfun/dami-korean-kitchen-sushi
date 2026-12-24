import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { getSql } from "@/lib/db";
import { parseJsonBody } from "@/lib/http";
import {
  RESERVATION_CODE_RE,
  extractFieldErrors,
  reservationFormSchema,
} from "@/lib/validation";
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
  safeErrorResponse,
} from "@/lib/security";

function generateConfirmationCode(): string {
  return `DAMI-${randomBytes(3).toString("hex").toUpperCase()}`;
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const rl = checkRateLimit("res-create", ip, 6, 15 * 60_000);
  if (!rl.allowed) {
    return rateLimitResponse(
      rl.retryAfterSec,
      "Too many reservation attempts. Please wait a few minutes or call +40 770 282 015."
    );
  }

  const parsedBody = await parseJsonBody(req);
  if (!parsedBody.ok) return parsedBody.response;

  try {
    const parsed = reservationFormSchema.safeParse(parsedBody.data);

    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          code: "VALIDATION_ERROR",
          error: parsed.error.issues[0]?.message || "Validation failed",
          hint: "Check field errors below. Dates must be today or later (within 180 days), times within opening hours (Mon–Sat 12:00–21:30, Sun 12:00–20:30), partySize 1–20.",
          docs: "/openapi.json",
          issues: parsed.error.flatten().fieldErrors,
          fieldErrors: extractFieldErrors(parsed.error),
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    if (data.companyFax && data.companyFax.trim().length > 0) {
      return NextResponse.json(
        {
          ok: false,
          code: "SPAM_REJECTED",
          error: "Unable to process this request.",
          docs: "/openapi.json",
        },
        { status: 400 }
      );
    }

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
    console.error("[dami-api] reservation create failed:", error);
    const isProd = process.env.NODE_ENV === "production";
    return NextResponse.json(
      {
        ok: false,
        code: "RESERVATION_CREATE_FAILED",
        error:
          !isProd && error instanceof Error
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
  const ip = getClientIp(req);
  const rl = checkRateLimit("res-lookup", ip, 25, 10 * 60_000);
  if (!rl.allowed) {
    return rateLimitResponse(
      rl.retryAfterSec,
      "Too many lookup requests. Please wait a few minutes and try again."
    );
  }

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

    if (!RESERVATION_CODE_RE.test(code)) {
      return NextResponse.json(
        {
          ok: false,
          code: "INVALID_CODE_FORMAT",
          error: "Invalid confirmation code format.",
          hint: "Expected format: DAMI-XXXXXX (6 hexadecimal characters).",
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
    return safeErrorResponse("Reservation lookup failed.", error, 500);
  }
}
