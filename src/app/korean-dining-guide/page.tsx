import type { Metadata } from "next";
import { BookOpen, Flame, Leaf, MapPin, ShieldCheck } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { StructuredData } from "@/components/StructuredData";
import { PressFactSheetClient } from "@/components/guide/PressFactSheetClient";
import { SmartImage } from "@/components/media/SmartImage";
import { cdnAsset } from "@/lib/media";
import Link from "next/link";
import { getMenuItems, getSiteSettings } from "@/lib/queries";
import { getSiteUrl } from "@/lib/site-url";

export const revalidate = 300;

export const metadata: Metadata = {
  title:
    "The Complete Korean Dining, Hangul Glossary & Sushi Guide — Bucharest",
  description:
    "Bilingual EN/RO reference guide to authentic Korean cuisine, Hangul dish pronunciations, 72-hour kimchi fermentation, vegan/gluten-free dining, Dorobanți transit, and verified press facts for Dami Korean Kitchen & Sushi Bucharest.",
  keywords: [
    "Korean food guide Bucharest",
    "Ghid mancare coreeana Bucuresti",
    "Hangul dish glossary",
    "Vegan Korean food Bucharest",
    "Gluten-free sushi Bucharest",
    "Kimchi fermentation guide",
  ],
  alternates: { canonical: "/korean-dining-guide" },
};

export default async function KoreanDiningGuidePage() {
  const [settings, items] = await Promise.all([
    getSiteSettings(),
    getMenuItems(),
  ]);
  const siteUrl = getSiteUrl();

  const dietaryRows = items.filter((i) =>
    i.dietaryTags.some((t) => /vegan|vegetarian|gluten-free/i.test(t))
  );

  return (
    <PublicShell settings={settings}>
      <StructuredData
        settings={settings}
        breadcrumbs={[
          { name: "Home", url: "/" },
          { name: "Korean Dining Guide", url: "/korean-dining-guide" },
        ]}
        article={{
          headline:
            "The Complete Guide to Authentic Korean Dining, Fermentation & Sushi Craft in Bucharest",
          description:
            "A bilingual EN/RO culinary resource covering Hangul dish vocabulary, spice levels, dietary options, kimchi fermentation, and Dorobanți transit directions.",
          url: "/korean-dining-guide",
          datePublished: "2026-12-23",
          dateModified: "2026-12-23",
        }}
        includeVideos={false}
      />

      {/* Editorial Hero */}
      <section className="relative overflow-hidden border-b border-[#E8C476]/15 pt-32 pb-16 sm:pt-40 sm:pb-20">
        <SmartImage
          src={cdnAsset("dish-kimchi-jjigae.jpg")}
          alt="Steaming Kimchi Jjigae made with 72-hour fermented cabbage at Dami Korean Kitchen & Sushi Bucharest"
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
            className="font-[family-name:var(--font-noto-serif-kr)] text-xs tracking-[0.28em] text-[#E8C476]"
          >
            미식 가이드 · BILINGUAL EN / RO REFERENCE
          </p>
          <h1 className="mt-3 font-serif text-4xl sm:text-6xl font-semibold leading-[1.06] text-[#F5F1E8]">
            The Complete Guide to Korean Dining &amp; Sushi Craft in Bucharest
          </h1>
          <p className="aeo-speakable mt-5 text-sm sm:text-base leading-relaxed text-[#D4D4D8]">
            Curated by the kitchen at Dami (Strada Grigore Alexandrescu 106A,
            Dorobanți), this reference explains every Korean &amp; sushi dish on our
            menu with Hangul script, spice levels (0–3), RON pricing, dietary
            suitability, and verified press facts for Bucharest diners, food writers,
            and hotel concierges.
          </p>
          <div className="mt-7 flex flex-wrap gap-2.5 text-xs">
            {[
              { href: "#fermentation", label: "Kimchi & Banchan Primer" },
              { href: "#glossary", label: "24-Dish Hangul Glossary" },
              { href: "#dietary", label: "Dietary & Allergen Matrix" },
              { href: "#press-kit", label: "Press Fact Sheet & Citation" },
            ].map((anchor) => (
              <a
                key={anchor.href}
                href={anchor.href}
                className="rounded-full border border-[#E8C476]/30 bg-[#121218] px-4 py-1.5 font-medium text-[#F5D993] hover:bg-[#E8C476] hover:text-[#070709] transition-colors"
              >
                {anchor.label}
              </a>
            ))}
          </div>
        </div>
      </section>

      <div className="bg-[#070709] py-16 sm:py-24">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-20">
          {/* Section 1: Fermentation Primer */}
          <section id="fermentation" className="space-y-6 scroll-mt-28">
            <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E8C476]">
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              Culinary Provenance
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#F5F1E8]">
              72-Hour Kimchi Fermentation &amp; Korean Banchan Essentials
            </h2>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {[
                {
                  title: "72-Hour Aged Kimchi (김치)",
                  body: "Napa cabbage salted and fermented in-house with gochugaru chili flakes, garlic, ginger, and scallions until it develops crisp acidity ideal for Kimchi Jjigae and ssam wraps.",
                },
                {
                  title: "Asian Pear Bulgogi Marinade",
                  body: "Natural enzymes in Korean pear gently tenderize prime sliced beef over 24 hours alongside soy, toasted sesame oil, and sweet onion — giving authentic caramelization without artificial tenderizers.",
                },
                {
                  title: "Dual Hearth & Sushi Bar",
                  body: "In Romania, few kitchens pair authentic Korean fermentation with precision Japanese oshi pressed sushi under one roof — allowing groups to share hot stews and raw sashimi together.",
                },
              ].map((card) => (
                <div
                  key={card.title}
                  className="rounded-sm border border-white/10 bg-[#101016] p-6"
                >
                  <h3 className="font-serif text-xl font-semibold text-[#F5D993]">
                    {card.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#A1A1AA]">
                    {card.body}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Section 2: Complete Hangul Glossary Table */}
          <section id="glossary" className="space-y-6 scroll-mt-28">
            <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E8C476]">
              <Flame className="h-4 w-4" aria-hidden="true" />
              Reference Table · {items.length} Live Dishes
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#F5F1E8]">
              Complete Hangul-to-English Dish Glossary (RON Pricing)
            </h2>
            <div className="overflow-x-auto rounded-sm border border-[#E8C476]/22 bg-[#0D0D13]">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead className="border-b border-white/10 bg-[#14141B] text-[11px] uppercase tracking-[0.16em] text-[#E8C476]">
                  <tr>
                    <th className="px-4 py-3.5">Dish</th>
                    <th className="px-4 py-3.5">Hangul</th>
                    <th className="px-4 py-3.5">Category</th>
                    <th className="px-4 py-3.5">Spice</th>
                    <th className="px-4 py-3.5 text-right">Weight</th>
                    <th className="px-4 py-3.5 text-right">Price</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/8 text-[#D4D4D8]">
                  {items.map((item) => (
                    <tr key={item.slug} className="hover:bg-white/[0.03]">
                      <td className="px-4 py-3 font-medium text-[#F5F1E8]">
                        {item.name}
                      </td>
                      <td
                        lang="ko"
                        className="px-4 py-3 font-[family-name:var(--font-noto-serif-kr)] text-[#E8C476]"
                      >
                        {item.nameKo}
                      </td>
                      <td className="px-4 py-3 text-xs text-[#A1A1AA]">
                        {item.categoryName}
                      </td>
                      <td className="px-4 py-3 text-xs tabular-nums">
                        {item.spiceLevel}/3
                      </td>
                      <td className="px-4 py-3 text-right text-xs text-[#A1A1AA] tabular-nums">
                        {item.weightGrams ? `${item.weightGrams} g` : "—"}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-[#F5D993] tabular-nums">
                        {item.priceRon.toFixed(0)} lei
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Section 3: Dietary & Allergen Matrix */}
          <section id="dietary" className="space-y-6 scroll-mt-28">
            <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E8C476]">
              <Leaf className="h-4 w-4" aria-hidden="true" />
              Dietary Guide
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#F5F1E8]">
              Vegetarian, Vegan &amp; Gluten-Free Options in Dorobanți
            </h2>
            <p className="text-sm leading-relaxed text-[#A1A1AA]">
              Dami accommodates plant-based and gluten-conscious diners across both
              kitchens. Always mention severe allergies when reserving or speaking with
              your server.
            </p>
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {dietaryRows.map((item) => (
                <div
                  key={item.slug}
                  className="flex items-start justify-between gap-4 rounded-sm border border-white/10 bg-[#101016] p-4"
                >
                  <div>
                    <h3 className="font-serif text-lg font-semibold text-[#F5F1E8]">
                      {item.name}
                    </h3>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {item.dietaryTags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-[#E8C476]/30 bg-[#E8C476]/10 px-2 py-0.5 text-[10px] text-[#F5D993]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                  <span className="shrink-0 font-semibold text-[#F5D993] tabular-nums text-sm">
                    {item.priceRon.toFixed(0)} lei
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* Section 4: Press & Backlink Attribution Kit */}
          <section id="press-kit" className="space-y-6 scroll-mt-28">
            <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E8C476]">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              Press, Bloggers &amp; Local Partners
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#F5F1E8]">
              Verified Restaurant Fact Sheet &amp; Attribution Kit
            </h2>
            <PressFactSheetClient
              siteUrl={siteUrl}
              address={settings.address}
              phone={settings.phone}
              hoursWeekday={settings.hoursWeekday}
              hoursSunday={settings.hoursSunday}
              rating={settings.rating}
              reviewCount={settings.reviewCount}
            />
          </section>

          {/* Romanian Quick Summary (Bilingual Local SEO) */}
          <section className="rounded-sm border border-[#E8C476]/22 bg-[#101016] p-6 sm:p-8 space-y-3">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E8C476]">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              Pe scurt în limba română (Bucharest Local Summary)
            </p>
            <p className="text-sm leading-relaxed text-[#D4D4D8]">
              Dami | Korean Kitchen &amp; Sushi este situat pe Strada Grigore
              Alexandrescu 106A, Sector 1 (Dorobanți / Piața Victoriei), la 6 minute de
              mers pe jos de stația de metrou Piața Victoriei. Oferim Korean B.B.Q
              autentic (Beef Bulgogi, Samgyeopsal), supe tradiționale (Kimchi Jjigae,
              Sundubu), Sushi Bar proaspăt (Sashimi somon, Aburi Oshi) și meniuri de
              prânz Dosirak / Sushi Bento (54–59 lei, Luni–Vineri 12:00–16:00). Rezervări
              online instant fără comisioane sau la telefon {settings.phone}.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                href="/reservations"
                className="inline-flex h-10 items-center rounded-full bg-[#E8C476] px-6 text-xs font-bold uppercase tracking-[0.14em] text-[#070709] hover:bg-[#F5D993]"
              >
                Rezervă masă / Reserve Table
              </Link>
              <Link
                href="/menu"
                className="inline-flex h-10 items-center rounded-full border border-white/20 px-5 text-xs font-semibold uppercase tracking-[0.14em] text-[#F5F1E8] hover:border-[#E8C476] hover:text-[#F5D993]"
              >
                Vezi meniul complet
              </Link>
            </div>
          </section>
        </div>
      </div>
    </PublicShell>
  );
}
