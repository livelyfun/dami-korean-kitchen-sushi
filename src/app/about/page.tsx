import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Flame, Fish, MapPin, Star } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { StructuredData } from "@/components/StructuredData";
import { SmartImage } from "@/components/media/SmartImage";
import { cdnAsset } from "@/lib/media";
import { getSiteSettings } from "@/lib/queries";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "About Dami — Seoul Kitchen & Artisan Sushi Bar in Dorobanți",
  description:
    "Discover the story behind Dami Korean Kitchen & Sushi on Strada Grigore Alexandrescu 106A, Bucharest: 72-hour in-house kimchi fermentation, 24-hour pear-marinated Bulgogi, and daily-sliced Norwegian salmon sashimi.",
  alternates: { canonical: "/about" },
};

export default async function AboutPage() {
  const settings = await getSiteSettings();

  return (
    <PublicShell settings={settings}>
      <StructuredData
        settings={settings}
        breadcrumbs={[
          { name: "Home", url: "/" },
          { name: "About", url: "/about" },
        ]}
        includeVideos={false}
      />

      <section className="relative overflow-hidden border-b border-[#E8C476]/15 pt-32 pb-16 sm:pt-40 sm:pb-20">
        <SmartImage
          src={cdnAsset("maps-interior.jpg")}
          alt="Inside Dami Korean Kitchen & Sushi dining room in Dorobanți, Bucharest"
          fill
          priority
          fetchPriority="high"
          sizes="100vw"
          className="object-cover opacity-38"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#070709] via-[#070709]/84 to-[#070709]/58"
        />
        <div className="relative z-10 mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <p
            lang="ko"
            className="font-[family-name:var(--font-noto-serif-kr)] text-xs tracking-[0.26em] text-[#E8C476]"
          >
            다미 소개 · ABOUT US
          </p>
          <h1 className="mt-3 font-serif text-4xl sm:text-6xl font-semibold leading-[1.06] text-[#F5F1E8]">
            Abundant Beauty &amp; Flavor, From Seoul to Bucharest
          </h1>
          <p className="aeo-speakable mt-5 max-w-2xl text-sm sm:text-base leading-relaxed text-[#D4D4D8]">
            Named after the Korean word <em>Dami</em> (다미), our restaurant at{" "}
            {settings.address} brings together authentic Seoul fermentation and a
            fresh artisan Sushi Bar in the calm heart of Dorobanți / Piața Victoriei.
          </p>
        </div>
      </section>

      <section className="bg-[#070709] py-16 sm:py-24">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-14">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="rounded-sm border border-[#E8C476]/22 bg-[#101016] p-6 space-y-3">
              <Flame className="h-5 w-5 text-[#E8C476]" aria-hidden="true" />
              <h2 className="font-serif text-2xl font-semibold text-[#F5F1E8]">
                72-Hour Fermentation
              </h2>
              <p className="text-sm leading-relaxed text-[#A1A1AA]">
                Every batch of napa kimchi is salted and aged in-house with gochugaru
                chili flakes, garlic, ginger, and scallions for crisp banchan and deep,
                bubbling Kimchi Jjigae.
              </p>
            </div>
            <div className="rounded-sm border border-[#E8C476]/22 bg-[#101016] p-6 space-y-3">
              <Fish className="h-5 w-5 text-[#E8C476]" aria-hidden="true" />
              <h2 className="font-serif text-2xl font-semibold text-[#F5F1E8]">
                Daily Sushi Bar
              </h2>
              <p className="text-sm leading-relaxed text-[#A1A1AA]">
                Fresh Norwegian salmon sashimi, flame-torched Aburi Ebi Oshi pressed
                sushi, signature Dragon Rolls, and vegan maki prepared to order on the
                same table as your Korean BBQ.
              </p>
            </div>
            <div className="rounded-sm border border-[#E8C476]/22 bg-[#101016] p-6 space-y-3">
              <Star className="h-5 w-5 text-[#E8C476]" aria-hidden="true" />
              <h2 className="font-serif text-2xl font-semibold text-[#F5F1E8]">
                {settings.rating.toFixed(1)} / 5.0 Rated
              </h2>
              <p className="text-sm leading-relaxed text-[#A1A1AA]">
                Trusted by Bucharest diners across {settings.reviewCount}+ verified
                Google Maps reviews for generous portions, honest RON pricing
                (13–115 lei), and warm hospitality.
              </p>
            </div>
          </div>

          <div className="rounded-sm border border-white/10 bg-[#0D0D13] p-8 space-y-4 text-sm sm:text-base leading-relaxed text-[#D4D4D8]">
            <h2 className="font-serif text-3xl font-semibold text-[#F5F1E8]">
              Our Philosophy &amp; Neighborhood
            </h2>
            <p>
              We built Dami so friends, families, and Sector 1 lunch teams never have
              to choose between a comforting stone-pot Dolsot Bibimbap and precision
              salmon sashimi. Our beef bulgogi marinates 24 hours in natural Asian pear
              enzymes, soy, and toasted sesame oil — zero shortcuts and zero artificial
              tenderizers.
            </p>
            <p className="flex items-center gap-2 text-sm text-[#A1A1AA]">
              <MapPin className="h-4 w-4 shrink-0 text-[#E8C476]" aria-hidden="true" />
              {settings.address}, {settings.neighborhood}, {settings.postalCode}{" "}
              {settings.city}, {settings.country} — 6 minutes on foot from Piața
              Victoriei Metro (M1/M2).
            </p>
            <div className="flex flex-wrap gap-3 pt-4">
              <Link
                href="/menu"
                className="inline-flex h-11 items-center gap-2 rounded-full bg-gradient-to-r from-[#E8C476] to-[#D4A752] px-6 text-xs font-bold uppercase tracking-[0.14em] text-[#070709] hover:from-[#F5D993] hover:to-[#E8C476]"
              >
                Explore Menu
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex h-11 items-center rounded-full border border-white/25 px-6 text-xs font-semibold uppercase tracking-[0.14em] text-[#F5F1E8] hover:border-[#E8C476] hover:text-[#F5D993]"
              >
                Contact &amp; Hours
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
