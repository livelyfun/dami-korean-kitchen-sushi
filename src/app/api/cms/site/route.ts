import { NextRequest, NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { requireCmsMutation, requireCmsSession } from "@/lib/auth";
import { DEFAULT_SITE_SETTINGS } from "@/lib/queries";
import { revalidateDamiTags } from "@/lib/cache-revalidate";
import { parseJsonBody } from "@/lib/http";
import { cmsSiteProfileSchema, extractFieldErrors } from "@/lib/validation";
import { safeErrorResponse } from "@/lib/security";

export const dynamic = "force-dynamic";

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
    const stored = (rows[0]?.value as Record<string, unknown> | undefined) ?? null;
    const profile = stored
      ? {
          ...DEFAULT_SITE_SETTINGS,
          ...stored,
          coordinates: {
            ...DEFAULT_SITE_SETTINGS.coordinates,
            ...((stored.coordinates as Record<string, unknown> | undefined) ?? {}),
          },
          socialLinks: {
            ...DEFAULT_SITE_SETTINGS.socialLinks,
            ...((stored.socialLinks as Record<string, unknown> | undefined) ?? {}),
          },
          videoUrls: {
            ...DEFAULT_SITE_SETTINGS.videoUrls!,
            ...((stored.videoUrls as Record<string, unknown> | undefined) ?? {}),
          },
        }
      : DEFAULT_SITE_SETTINGS;

    return NextResponse.json({ ok: true, profile });
  } catch (error) {
    return safeErrorResponse("Failed to load site profile.", error, 500);
  }
}

export async function PATCH(req: NextRequest) {
  const auth = await requireCmsMutation(req);
  if (!auth.ok) return auth.response;

  const parsedBody = await parseJsonBody(req);
  if (!parsedBody.ok) return parsedBody.response;

  try {
    const parsed = cmsSiteProfileSchema.safeParse(parsedBody.data);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message || "Invalid site profile settings.",
          fieldErrors: extractFieldErrors(parsed.error),
        },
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
    return safeErrorResponse("Failed to update site profile.", error, 500);
  }
}
