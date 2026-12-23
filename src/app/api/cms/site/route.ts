import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSql } from "@/lib/db";
import { requireCmsSession } from "@/lib/auth";
import { DEFAULT_SITE_SETTINGS } from "@/lib/queries";
import { revalidateDamiTags } from "@/lib/cache-revalidate";
import { parseJsonBody } from "@/lib/http";

export const dynamic = "force-dynamic";

const siteProfileSchema = z.object({
  brandName: z.string().trim().min(1).max(80),
  tagline: z.string().trim().min(2).max(120),
  subline: z.string().trim().min(2).max(160),
  address: z.string().trim().min(4).max(200),
  neighborhood: z.string().trim().min(2).max(120),
  city: z.string().trim().min(2).max(80),
  country: z.string().trim().min(2).max(80),
  postalCode: z.string().trim().min(2).max(20),
  phone: z.string().trim().min(5).max(40),
  phoneHref: z.string().trim().min(5).max(60),
  email: z.string().trim().email(),
  hoursWeekday: z.string().trim().min(3).max(120),
  hoursSunday: z.string().trim().min(3).max(120),
  rating: z.coerce.number().min(1).max(5),
  reviewCount: z.coerce.number().int().min(0),
  mapsUrl: z.string().trim().url(),
  coordinates: z.object({
    lat: z.coerce.number(),
    lng: z.coerce.number(),
  }),
  priceRange: z.string().trim().min(1).max(10),
  logoUrl: z.string().trim().optional(),
  videoUrls: z
    .object({
      heroCinematic: z.string().trim().min(1),
      locationMapTour: z.string().trim().min(1),
      signatureCraft: z.string().trim().min(1),
    })
    .optional(),
});

export async function GET() {
  const auth = await requireCmsSession();
  if (!auth.ok) return auth.response;

  try {
    const sql = getSql();
    const rows = await sql`
      SELECT value
      FROM site_settings
      WHERE key = 'restaurant_profile'
      LIMIT 1
    `;
    const profile = rows[0]?.value
      ? { ...DEFAULT_SITE_SETTINGS, ...(rows[0].value as Record<string, unknown>) }
      : DEFAULT_SITE_SETTINGS;

    return NextResponse.json({ ok: true, profile });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Failed to load site profile" },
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
    const parsed = siteProfileSchema.safeParse(parsedBody.data);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message || "Invalid site profile settings." },
        { status: 400 }
      );
    }

    const sql = getSql();
    await sql`
      INSERT INTO site_settings (key, value, updated_at)
      VALUES ('restaurant_profile', ${JSON.stringify(parsed.data)}::jsonb, NOW())
      ON CONFLICT (key) DO UPDATE SET
        value = EXCLUDED.value,
        updated_at = NOW()
    `;

    revalidateDamiTags(["site", "hero", "menu", "testimonials", "faqs"]);
    return NextResponse.json({ ok: true, profile: parsed.data });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Failed to update site profile" },
      { status: 500 }
    );
  }
}
