import type { Metadata } from "next";
import { ArrowRight, Clock, Footprints, Phone, UtensilsCrossed } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { StructuredData } from "@/components/StructuredData";
import { Cinematic3DCard } from "@/components/three/Cinematic3DCard";
import { SmartImage } from "@/components/media/SmartImage";
import { cdnAsset } from "@/lib/media";
import Link from "next/link";
import { getMenuItems, getSiteSettings } from "@/lib/queries";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Weekday Lunch Specials — Piața Victoriei & Dorobanți (54–59 lei)",
  description:
    "Fast, balanced Korean Dosirak Lunch Box (54 lei) and Sushi Bar Bento Special (59 lei) served Mon–Fri 12:00–16:00 near Piața Victoriei & Dorobanți, Bucharest. Meniu de prânz coreean și sushi Sector 1 București.",
  keywords: [
    "Korean lunch special Bucharest",
    "Meniu pranz coreean Bucuresti",
    "Meniu pranz Piata Victoriei",
    "Lunch Dorobanti Sector 1",
    "Dosirak Bucharest",
    "Sushi bento Bucharest",
  ],
  alternates: { canonical: "/lunch-special" },
};

const WALKING_TIMES = [
  { landmark: "Grigore Alexandrescu Hospital", time: "2 min walk" },
  { landmark: "Calea Dorobanți", time: "4 min walk" },
  { landmark: "Piața Victoriei Metro (M1/M2)", time: "6 min walk (480 m)" },
  { landmark: "Victoria Tower Offices", time: "6 min walk" },
  { landmark: "Piața Romană Metro (M2) & ASE", time: "9 min walk (720 m)" },
  { landmark: "Bulevardul Aviatorilor", time: "7 min walk" },
];

export default async function LunchSpecialPage() {
  const [settings, allItems] = await Promise.all([
    getSiteSettings(),
    getMenuItems(),
  ]);
  const lunchItems = allItems.filter((i) => i.categorySlug === "lunch-specials");

  return (
    <PublicShell settings={settings}>
      <StructuredData
        settings={settings}
        breadcrumbs={[
          { name: "Home", url: "/" },
          { name: "Lunch Specials", url: "/lunch-special" },
        ]}
        includeVideos={false}
      />

      <section className="relative overflow-hidden border-b border-[#E8C476]/15 pt-32 pb-20 sm:pt-40 sm:pb-24">
        <SmartImage
          src={cdnAsset("maps-table-spread.jpg")}
          alt="Korean lunch spread with Kimchi Jjigae, fried rice, and traditional banchan at Dami Bucharest"
          fill
          priority
          fetchPriority="high"
          sizes="100vw"
          className="object-cover opacity-40"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#070709] via-[#070709]/82 to-[#070709]/55"
        />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#E8C476]/35 bg-[#E8C476]/10 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F5D993]">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            Monday – Friday · 12:00 – 16:00
          </div>
          <h1 className="mt-4 max-w-3xl font-serif text-4xl sm:text-6xl font-semibold leading-[1.05] text-[#F5F1E8]">
            Weekday Korean &amp; Sushi Lunch Specials in Sector 1
          </h1>
          <p className="aeo-speakable mt-5 max-w-2xl text-sm sm:text-base leading-relaxed text-[#D4D4D8]">
            Dami serves weekday Dosirak lunch boxes (54 lei) and Sushi Bar Bento sets
            (59 lei) Monday through Friday from 12:00 to 16:00 at Strada Grigore
            Alexandrescu 106A — a 6-minute walk from Piața Victoriei offices and metro.
          </p>
          <div className="mt-8 flex flex-wrap gap-3.5">
            <Link
              href="/reservations"
              className="inline-flex h-12 items-center gap-2 rounded-full bg-gradient-to-r from-[#E8C476] to-[#D4A752] px-7 text-xs font-bold uppercase tracking-[0.14em] text-[#070709] hover:from-[#F5D993] hover:to-[#E8C476] transition-all"
            >
              Reserve Lunch Table
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <a
              href={settings.phoneHref}
              className="inline-flex h-12 items-center gap-2 rounded-full border border-white/25 px-6 text-xs font-semibold uppercase tracking-[0.14em] text-[#F5F1E8] hover:border-[#E8C476] hover:text-[#F5D993] transition-colors tabular-nums"
            >
              <Phone className="h-4 w-4 text-[#E8C476]" aria-hidden="true" />
              Order Takeaway: {settings.phone}
            </a>
          </div>
        </div>
      </section>

      <section className="bg-[#09090D] py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-16">
          {/* Lunch Boxes Comparison */}
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#E8C476]">
              Meniu de Prânz · Balanced Complete Sets
            </p>
            <h2 className="mt-2 font-serif text-3xl sm:text-5xl font-semibold text-[#F5F1E8]">
              Dosirak vs. Sushi Bento
            </h2>

            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
              {lunchItems.map((item) => (
                <Cinematic3DCard
                  key={item.slug}
                  maxTilt={5.5}
                  className="rounded-sm border border-[#E8C476]/28 bg-[#101016] p-8 flex flex-col justify-between"
                >
                  <div className="relative z-10">
                    <div className="relative mb-6 aspect-[16/9] w-full overflow-hidden rounded-sm border border-[#E8C476]/22 bg-[#0A0A0E]">
                      <SmartImage
                        src={
                          item.imageUrl ||
                          (item.slug.includes("sushi")
                            ? cdnAsset("dish-sushi-platter.jpg")
                            : cdnAsset("maps-table-spread.jpg"))
                        }
                        alt={item.imageAlt || item.name}
                        fill
                        sizes="(max-width: 768px) 100vw, 50vw"
                        className="object-cover"
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="flex h-11 w-11 items-center justify-center rounded-sm border border-[#E8C476]/40 bg-[#E8C476]/12 text-[#F5D993]">
                        <UtensilsCrossed className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span
                        lang="ko"
                        className="font-[family-name:var(--font-noto-serif-kr)] text-xs text-[#E8C476]"
                      >
                        {item.nameKo}
                      </span>
                    </div>
                    <h3 className="mt-5 font-serif text-3xl font-semibold text-[#F5F1E8]">
                      {item.name}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA]">
                      {item.description}
                    </p>
                  </div>

                  <div className="relative z-10 mt-8 flex items-center justify-between border-t border-white/10 pt-5">
                    <div>
                      <p className="font-serif text-3xl font-semibold text-[#F5D993] tabular-nums">
                        {item.priceRon.toFixed(0)} lei
                      </p>
                      {item.weightGrams && (
                        <p className="text-xs text-[#8E8E93] tabular-nums">
                          Approx. {item.weightGrams} g complete tray
                        </p>
                      )}
                    </div>
                    <Link
                      href="/reservations"
                      className="inline-flex h-10 items-center rounded-full bg-[#E8C476] px-5 text-xs font-bold uppercase tracking-[0.12em] text-[#070709] hover:bg-[#F5D993]"
                    >
                      Book Lunch
                    </Link>
                  </div>
                </Cinematic3DCard>
              ))}
            </div>
          </div>

          {/* Walking Times Grid */}
          <div className="border-t border-white/10 pt-14">
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#E8C476]">
              Local Convenience · Sector 1 Business Corridor
            </p>
            <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-semibold text-[#F5F1E8]">
              Walking Distance from Nearby Offices &amp; Metro
            </h2>
            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {WALKING_TIMES.map((entry) => (
                <div
                  key={entry.landmark}
                  className="flex items-center justify-between gap-4 rounded-sm border border-white/10 bg-[#101016] px-5 py-4"
                >
                  <span className="inline-flex items-center gap-2.5 text-sm text-[#F5F1E8]">
                    <Footprints className="h-4 w-4 text-[#E8C476]" aria-hidden="true" />
                    {entry.landmark}
                  </span>
                  <span className="text-xs font-semibold text-[#F5D993] whitespace-nowrap tabular-nums">
                    {entry.time}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
