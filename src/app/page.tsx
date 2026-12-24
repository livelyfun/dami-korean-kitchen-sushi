import { Suspense } from "react";
import dynamic from "next/dynamic";
import { PublicShell } from "@/components/layout/PublicShell";
import { HeroCarousel } from "@/components/HeroCarousel";
import { CulinaryPillars } from "@/components/CulinaryPillars";
import { StorySection } from "@/components/StorySection";
import { ReservationForm } from "@/components/ReservationForm";
import { StructuredData } from "@/components/StructuredData";
import Link from "next/link";
import { getVerifiedVideoUrl } from "@/lib/motion";
import {
  getFaqs,
  getHeroSlides,
  getMenuCategories,
  getMenuItems,
  getSiteSettings,
  getTestimonials,
} from "@/lib/queries";

const SignatureDishes = dynamic(() =>
  import("@/components/SignatureDishes").then((mod) => mod.SignatureDishes)
);
const CravingConcierge = dynamic(() =>
  import("@/components/interactive/CravingConcierge").then(
    (mod) => mod.CravingConcierge
  )
);
const MenuShowcase = dynamic(() =>
  import("@/components/MenuShowcase").then((mod) => mod.MenuShowcase)
);
const TestimonialsSection = dynamic(() =>
  import("@/components/TestimonialsSection").then(
    (mod) => mod.TestimonialsSection
  )
);
const ReservationExperience = dynamic(() =>
  import("@/components/interactive/ReservationExperience").then(
    (mod) => mod.ReservationExperience
  )
);
const LocationSection = dynamic(() =>
  import("@/components/LocationSection").then((mod) => mod.LocationSection)
);
const FaqSection = dynamic(() =>
  import("@/components/FaqSection").then((mod) => mod.FaqSection)
);

export const revalidate = 300;

export default async function HomePage() {
  const [
    settings,
    heroSlides,
    categories,
    items,
    testimonials,
    faqs,
  ] = await Promise.all([
    getSiteSettings(),
    getHeroSlides(),
    getMenuCategories(),
    getMenuItems(),
    getTestimonials(),
    getFaqs(),
  ]);

  const signatureDishes = items.filter((d) => d.isSignature).slice(0, 4);

  return (
    <PublicShell settings={settings}>
      <StructuredData
        settings={settings}
        categories={categories}
        items={items}
        faqs={faqs}
        testimonials={testimonials}
        itemList={signatureDishes.map((d) => ({
          name: `${d.name} (${d.nameKo})`,
          url: `/menu?category=${d.categorySlug}`,
        }))}
        breadcrumbs={[{ name: "Home", url: "/" }]}
        includeVideos={Boolean(getVerifiedVideoUrl(settings.videoUrls?.heroCinematic))}
      />

      <HeroCarousel
        slides={heroSlides}
        defaultVideoUrl={settings.videoUrls?.heroCinematic}
      />

      <SignatureDishes
        dishes={signatureDishes}
        signatureVideoUrl={settings.videoUrls?.signatureCraft}
      />

      <CravingConcierge items={items} />

      <CulinaryPillars />

      <MenuShowcase categories={categories} items={items} />

      <StorySection />

      <TestimonialsSection
        testimonials={testimonials}
        rating={settings.rating}
      />

      {/* Inline Reservations Section with Interactive 3D Seating Explorer */}
      <section
        id="reserve"
        aria-labelledby="reserve-heading"
        className="cinema-defer border-t border-[#E8C476]/14 bg-[#09090D] py-20 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5 space-y-5">
              <p
                lang="ko"
                className="font-[family-name:var(--font-noto-serif-kr)] text-xs tracking-[0.24em] text-[#E8C476]"
              >
                예약 안내 · RESERVATIONS
              </p>
              <h2
                id="reserve-heading"
                className="font-serif text-3xl sm:text-5xl font-semibold tracking-tight text-[#F5F1E8]"
              >
                Book Your Table in Dorobanți
              </h2>
              <p className="aeo-speakable text-sm sm:text-base leading-relaxed text-[#A1A1AA]">
                Reserve an intimate dinner table, a sizzling Korean B.B.Q feast, or
                front-row seats at our Sushi Bar on Strada Grigore Alexandrescu 106A.
                Instant confirmation codes with zero booking fees.
              </p>

              <div className="rounded-sm border border-[#E8C476]/20 bg-[#111117] p-6 space-y-3 text-sm">
                <p className="font-semibold text-[#F5F1E8]">
                  Prefer to book by phone or for 8+ guests?
                </p>
                <p className="text-[#A1A1AA]">
                  Call our host desk directly at{" "}
                  <a
                    href={settings.phoneHref}
                    className="font-semibold text-[#F5D993] underline decoration-[#E8C476]/50 underline-offset-4 tabular-nums"
                  >
                    {settings.phone}
                  </a>
                  .
                </p>
                <p className="text-xs text-[#8E8E93]">
                  {settings.hoursWeekday} · {settings.hoursSunday}
                </p>
              </div>

              <Link
                href="/reservations"
                className="inline-block text-xs font-semibold uppercase tracking-[0.16em] text-[#E8C476] hover:text-[#F5D993] transition-colors"
              >
                Open dedicated reservations page →
              </Link>
            </div>

            <div className="lg:col-span-7">
              <Suspense fallback={<ReservationForm />}>
                <ReservationExperience />
              </Suspense>
            </div>
          </div>
        </div>
      </section>

      <LocationSection settings={settings} />

      <FaqSection faqs={faqs} />
    </PublicShell>
  );
}
