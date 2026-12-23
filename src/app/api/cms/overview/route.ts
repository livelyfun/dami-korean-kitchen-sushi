import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { requireCmsSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireCmsSession();
  if (!auth.ok) return auth.response;

  try {
    const sql = getSql();
    const [counts] = await sql`
      SELECT
        (SELECT COUNT(*)::int FROM menu_items) AS "menuItemsCount",
        (SELECT COUNT(*)::int FROM menu_items WHERE is_available = TRUE) AS "availableMenuItemsCount",
        (SELECT COUNT(*)::int FROM menu_categories) AS "categoriesCount",
        (SELECT COUNT(*)::int FROM hero_slides WHERE is_active = TRUE) AS "heroSlidesCount",
        (SELECT COUNT(*)::int FROM reservations) AS "reservationsCount",
        (SELECT COUNT(*)::int FROM reservations WHERE status = 'confirmed') AS "confirmedReservationsCount",
        (SELECT COUNT(*)::int FROM testimonials) AS "testimonialsCount",
        (SELECT COUNT(*)::int FROM faqs WHERE is_active = TRUE) AS "faqsCount",
        (SELECT COUNT(*)::int FROM media_assets) AS "mediaAssetsCount"
    `;

    const recentReservations = await sql`
      SELECT
        id,
        confirmation_code AS "confirmationCode",
        guest_name AS "guestName",
        party_size AS "partySize",
        reservation_date::text AS "reservationDate",
        reservation_time AS "reservationTime",
        seating_preference AS "seatingPreference",
        status
      FROM reservations
      ORDER BY created_at DESC
      LIMIT 5
    `;

    return NextResponse.json(
      {
        ok: true,
        admin: {
          username: auth.session.username,
          adminPath: auth.session.adminPath,
        },
        counts,
        recentReservations,
      },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Failed to load CMS overview" },
      { status: 500 }
    );
  }
}
