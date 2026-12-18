import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { HeroCarousel } from "@/components/HeroCarousel";
import { SignatureDishes } from "@/components/SignatureDishes";
import { CulinaryPillars } from "@/components/CulinaryPillars";
import { MenuShowcase } from "@/components/MenuShowcase";
import { StorySection } from "@/components/StorySection";
import { TestimonialsSection } from "@/components/TestimonialsSection";
import { ReservationForm } from "@/components/ReservationForm";
import { LocationSection } from "@/components/LocationSection";
import { FaqSection } from "@/components/FaqSection";
import { Footer } from "@/components/Footer";
import { StructuredData } from "@/components/StructuredData";
import {
  getFaqs,
  getHeroSlides,
  getMenuCategories,
  getMenuItems,
  getSignatureDishes,
  getSiteSettings,
  getTestimonials,
} from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [
    settings,
    heroSlides,
    signatureDishes,
    categories,
    items,
    testimonials,
    faqs,
  ] = await Promise.all([
    getSiteSettings(),
    getHeroSlides(),
    getSignatureDishes(),
    getMenuCategories(),
    getMenuItems(),
    getTestimonials(),
    getFaqs(),
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <StructuredData
        settings={settings}
        categories={categories}
        items={items}
        faqs={faqs}
        breadcrumbs={[{ name: "Home", url: "/" }]}
      />

      <Navbar phone={settings.phone} phoneHref={settings.phoneHref} />

      <main className="flex-1">
        <HeroCarousel slides={heroSlides} />

        <SignatureDishes dishes={signatureDishes} />

        <CulinaryPillars />

        <MenuShowcase categories={categories} items={items} />

        <StorySection />

        <TestimonialsSection
          testimonials={testimonials}
          rating={settings.rating}
        />

        {/* Inline Reservations Section (SXO Conversion Band) */}
        <section
          id="reserve"
          aria-labelledby="reserve-heading"
          className="bg-white py-20 sm:py-24 border-b border-[#E5E2DC]"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
              <div className="lg:col-span-5 space-y-5">
                <p
                  lang="ko"
                  className="font-[family-name:var(--font-noto-serif-kr)] text-xs tracking-[0.24em] text-[#9A742B]"
                >
                  예약 안내 · RESERVATIONS
                </p>
                <h2
                  id="reserve-heading"
                  className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#141416]"
                >
                  Book Your Table in Dorobanți
                </h2>
                <p className="text-sm sm:text-base leading-relaxed text-[#52525B]">
                  Reserve an intimate dinner table, a Korean B.B.Q feast with friends, or
                  seats at our Sushi Bar. Instant confirmation with zero booking fees.
                </p>

                <div className="rounded-sm border border-[#E5E2DC] bg-[#FAF8F4] p-6 space-y-3 text-sm">
                  <p className="font-semibold text-[#141416]">
                    Prefer to book by phone or for 8+ guests?
                  </p>
                  <p className="text-[#52525B]">
                    Call our host desk directly at{" "}
                    <a
                      href={settings.phoneHref}
                      className="font-semibold text-[#141416] underline decoration-[#D4AF6A] underline-offset-4"
                    >
                      {settings.phone}
                    </a>
                    .
                  </p>
                  <p className="text-xs text-[#71717A]">
                    {settings.hoursWeekday} · {settings.hoursSunday}
                  </p>
                </div>

                <Link
                  href="/reservations"
                  className="inline-block text-xs font-semibold uppercase tracking-[0.16em] text-[#8E6B23] hover:text-[#141416] transition-colors"
                >
                  Open dedicated reservations page →
                </Link>
              </div>

              <div className="lg:col-span-7">
                <ReservationForm />
              </div>
            </div>
          </div>
        </section>

        <LocationSection settings={settings} />

        <FaqSection faqs={faqs} />
      </main>

      <Footer settings={settings} logoUrl={settings.logoUrl} />
    </div>
  );
}
