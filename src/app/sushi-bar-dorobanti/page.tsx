import type { Metadata } from "next";
import Image from "next/image";
import { ArrowRight, Fish, Sparkles } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { StructuredData } from "@/components/StructuredData";
import { Cinematic3DCard } from "@/components/three/Cinematic3DCard";
import { TransitionLink } from "@/components/navigation/TransitionLink";
import { SmartImage } from "@/components/media/SmartImage";
import { getMenuItems, getSiteSettings } from "@/lib/queries";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Sushi Bar in Dorobanți — Sashimi, Aburi Oshi & Dragon Rolls",
  description:
    "Precision Sushi Bar in Dorobanți / Piața Victoriei, Bucharest: Norwegian Salmon Sashimi (68 lei), flame-torched Aburi Ebi Oshi (62 lei), Dami Dragon Roll (64 lei), and Signature Sushi & Oshi Platter (115 lei). Sushi proaspăt Dorobanți București.",
  keywords: [
    "Sushi Bar Dorobanti",
    "Best sushi Piata Victoriei",
    "Aburi Oshi sushi Bucharest",
    "Salmon sashimi Bucharest",
    "Sushi Dorobanti Bucuresti",
    "Vegan sushi Bucharest",
  ],
  alternates: { canonical: "/sushi-bar-dorobanti" },
};

export default async function SushiBarPage() {
  const [settings, allItems] = await Promise.all([
    getSiteSettings(),
    getMenuItems(),
  ]);
  const sushiItems = allItems.filter((i) => i.categorySlug === "sushi-bar");

  return (
    <PublicShell settings={settings}>
      <StructuredData
        settings={settings}
        breadcrumbs={[
          { name: "Home", url: "/" },
          { name: "Sushi Bar Dorobanți", url: "/sushi-bar-dorobanti" },
        ]}
        includeVideos={false}
      />

      <section className="relative overflow-hidden border-b border-[#E8C476]/15 pt-32 pb-20 sm:pt-40 sm:pb-24">
        <Image
          src="/images/hero-sushi.jpg"
          alt="Fresh Norwegian salmon sashimi and pressed Aburi Oshi sushi at Dami Dorobanți"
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
          <p
            lang="ko"
            className="font-[family-name:var(--font-noto-serif-kr)] text-xs tracking-[0.28em] text-[#E8C476]"
          >
            스시 &amp; 사시미 · DOROBANȚI, BUCHAREST
          </p>
          <h1 className="mt-3 max-w-3xl font-serif text-4xl sm:text-6xl font-semibold leading-[1.05] text-[#F5F1E8]">
            Precision Sushi Bar &amp; Pressed Oshi in Dorobanți
          </h1>
          <p className="aeo-speakable mt-5 max-w-2xl text-sm sm:text-base leading-relaxed text-[#D4D4D8]">
            Beside our Korean hearth on Strada Grigore Alexandrescu 106A, Dami&apos;s
            Sushi Bar slices Norwegian salmon sashimi (68 lei), flame-torched Aburi
            Ebi Oshi (62 lei), vegan avocado-shiitake rolls (44 lei), and our signature
            platter (115 lei) daily.
          </p>
          <div className="mt-8 flex flex-wrap gap-3.5">
            <TransitionLink
              href="/reservations?seating=Sushi+Counter"
              className="inline-flex h-12 items-center gap-2 rounded-full bg-gradient-to-r from-[#E8C476] to-[#D4A752] px-7 text-xs font-bold uppercase tracking-[0.14em] text-[#070709] hover:from-[#F5D993] hover:to-[#E8C476] transition-all"
            >
              Book Sushi Counter Seats
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </TransitionLink>
            <TransitionLink
              href="/menu?category=sushi-bar"
              className="inline-flex h-12 items-center rounded-full border border-white/25 px-6 text-xs font-semibold uppercase tracking-[0.14em] text-[#F5F1E8] hover:border-[#E8C476] hover:text-[#F5D993] transition-colors"
            >
              Open Full Sushi Filter
            </TransitionLink>
          </div>
        </div>
      </section>

      <section className="bg-[#09090D] py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#E8C476]">
                Sliced to Order · Piața Victoriei / Dorobanți
              </p>
              <h2 className="mt-2 font-serif text-3xl sm:text-5xl font-semibold text-[#F5F1E8]">
                Sashimi, Aburi Oshi &amp; Signature Rolls
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs text-[#A1A1AA]">
              <Fish className="h-3.5 w-3.5 text-[#E8C476]" aria-hidden="true" />
              44 lei – 115 lei · Fresh Cut Daily
            </span>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
            {sushiItems.map((item) => (
              <Cinematic3DCard
                key={item.slug}
                maxTilt={5}
                className="flex flex-col justify-between rounded-sm border border-[#E8C476]/20 bg-[#101016] p-6"
              >
                <div className="relative z-10 flex items-start gap-4">
                  {item.imageUrl && (
                    <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-sm border border-[#E8C476]/25">
                      <SmartImage
                        src={item.imageUrl}
                        alt={item.imageAlt || item.name}
                        fill
                        quality={75}
                        sizes="96px"
                        className="object-cover"
                      />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span
                        lang="ko"
                        className="font-[family-name:var(--font-noto-serif-kr)] text-[#E8C476]"
                      >
                        {item.nameKo}
                      </span>
                      {item.isSignature && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-[#E8C476]/35 bg-[#E8C476]/12 px-2 py-0.5 text-[10px] text-[#F5D993]">
                          <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                          Signature
                        </span>
                      )}
                    </div>
                    <h3 className="mt-1 font-serif text-2xl font-semibold text-[#F5F1E8]">
                      {item.name}
                    </h3>
                    <p className="mt-2 text-sm text-[#A1A1AA] leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-serif text-2xl font-semibold text-[#F5D993] tabular-nums">
                      {item.priceRon.toFixed(0)} lei
                    </p>
                    {item.weightGrams && (
                      <p className="text-[11px] text-[#8E8E93] tabular-nums">
                        {item.weightGrams} g
                      </p>
                    )}
                  </div>
                </div>
              </Cinematic3DCard>
            ))}
          </div>

          <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
            {[
              {
                title: "What Makes Aburi Oshi Special?",
                body: "Sushi rice and fish are hand-pressed inside a wooden oshibako mold, then flame-torched tableside with yuzu-miso glaze for a delicate smoky finish.",
              },
              {
                title: "Best Pairing: Soju & Yuzu Tea",
                body: "Balance rich Norwegian salmon sashimi with chilled Peach or Original Soju (58 lei), or opt for caffeine-free Yuzu & Roasted Barley Tea (24 lei).",
              },
              {
                title: "Dual-Kitchen Table Freedom",
                body: "Order sashimi and dragon rolls alongside Kimchi Jjigae or Beef Bulgogi at the exact same table — ideal for mixed-preference Dorobanți groups.",
              },
            ].map((card) => (
              <div
                key={card.title}
                className="rounded-sm border border-white/10 bg-[#101016] p-6"
              >
                <h3 className="font-serif text-xl font-semibold text-[#F5D993]">
                  {card.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">
                  {card.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
