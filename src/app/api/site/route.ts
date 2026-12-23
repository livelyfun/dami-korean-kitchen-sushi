import { NextResponse } from "next/server";
import {
  getFaqs,
  getHeroSlides,
  getSiteSettings,
  getTestimonials,
} from "@/lib/queries";

export async function GET() {
  try {
    const [settings, heroSlides, testimonials, faqs] = await Promise.all([
      getSiteSettings(),
      getHeroSlides(),
      getTestimonials(),
      getFaqs(),
    ]);

    return NextResponse.json(
      {
        settings,
        heroSlides,
        testimonials,
        faqs,
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
        },
      }
    );
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Failed to load site data",
      },
      { status: 500 }
    );
  }
}
