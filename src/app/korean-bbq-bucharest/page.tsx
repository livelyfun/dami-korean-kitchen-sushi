import type { Metadata } from "next";
import Image from "next/image";
import { ArrowRight, Flame, MapPin, Sparkles } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { StructuredData } from "@/components/StructuredData";
import { Cinematic3DCard } from "@/components/three/Cinematic3DCard";
import { TransitionLink } from "@/components/navigation/TransitionLink";
import { SmartImage } from "@/components/media/SmartImage";
import { getMenuItems, getSiteSettings } from "@/lib/queries";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Korean B.B.Q in Bucharest — Bulgogi, Samgyeopsal & Dorobanți Grill",
  description:
    "Authentic Korean B.B.Q in Bucharest Sector 1 (Dorobanți / Piața Victoriei): 24-hour Asian pear-marinated Beef Bulgogi (79 lei), thick-cut Samgyeopsal (70 lei), Moksal, and Chuncheon Dak Galbi. Grătar coreean București la Strada Grigore Alexandrescu 106A.",
  keywords: [
    "Korean BBQ Bucharest",
    "Korean BBQ Bucuresti",
    "Beef Bulgogi Bucharest",
    "Samgyeopsal Bucharest",
    "Gratar coreean Dorobanti",
    "Restaurant coreean Sector 1",
  ],
  alternates: { canonical: "/korean-bbq-bucharest" },
};

const BBQ_STEPS = [
  {
    name: "Prepare Your Ssam Wrap",
    text: "Place a crisp lettuce or perilla leaf flat on your palm as the fresh base for balancing caramelized Korean BBQ meats.",
  },
  {
    name: "Add Pear-Marinated Meat & Banchan",
    text: "Layer sizzling Beef Bulgogi or thick-cut Samgyeopsal with a spoonful of warm short-grain rice and house 72-hour fermented kimchi.",
  },
  {
    name: "Finish with Roasted Garlic & Ssamjang",
    text: "Top with a dab of savory ssamjang paste, roasted garlic, and green chili slice — fold tightly and enjoy in one bold bite.",
  },
  {
    name: "Pair with Chilled Soju or Barley Tea",
    text: "Reset the palate between bites with chilled Korean Soju (58 lei) or caffeine-free House Yuzu & Roasted Barley Tea (24 lei).",
  },
];

export default async function KoreanBbqPage() {
  const [settings, allItems] = await Promise.all([
    getSiteSettings(),
    getMenuItems(),
  ]);
  const bbqItems = allItems.filter((i) => i.categorySlug === "korean-bbq");

  return (
    <PublicShell settings={settings}>
      <StructuredData
        settings={settings}
        breadcrumbs={[
          { name: "Home", url: "/" },
          { name: "Korean B.B.Q Bucharest", url: "/korean-bbq-bucharest" },
        ]}
        howTo={{
          name: "How to Eat Authentic Korean B.B.Q (Ssam Etiquette) at Dami Bucharest",
          description:
            "A four-step guide to enjoying Beef Bulgogi and Samgyeopsal lettuce wraps the traditional Seoul way in Dorobanți.",
          steps: BBQ_STEPS,
        }}
        includeVideos={false}
      />

      {/* Hero Band */}
      <section className="relative overflow-hidden border-b border-[#E8C476]/15 pt-32 pb-20 sm:pt-40 sm:pb-24">
        <Image
          src="/images/hero-kbbq.jpg"
          alt="Marinated Beef Bulgogi and Korean BBQ served at Dami Bucharest"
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
            코리안 바비큐 · DOROBANȚI, BUCHAREST
          </p>
          <h1 className="mt-3 max-w-3xl font-serif text-4xl sm:text-6xl font-semibold leading-[1.05] text-[#F5F1E8]">
            Authentic Korean B.B.Q in the Heart of Bucharest
          </h1>
          <p className="aeo-speakable mt-5 max-w-2xl text-sm sm:text-base leading-relaxed text-[#D4D4D8]">
            At Dami (Strada Grigore Alexandrescu 106A, Sector 1), Korean B.B.Q plates
            range from 64 lei to 79 lei and include crisp lettuce wraps, ssamjang, and
            house-fermented kimchi — 6 minutes on foot from Piața Victoriei Metro.
          </p>
          <div className="mt-8 flex flex-wrap gap-3.5">
            <TransitionLink
              href="/reservations?seating=Korean+BBQ+Table"
              className="inline-flex h-12 items-center gap-2 rounded-full bg-gradient-to-r from-[#E8C476] to-[#D4A752] px-7 text-xs font-bold uppercase tracking-[0.14em] text-[#070709] hover:from-[#F5D993] hover:to-[#E8C476] transition-all"
            >
              Book a Korean BBQ Table
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </TransitionLink>
            <TransitionLink
              href="/menu?category=korean-bbq"
              className="inline-flex h-12 items-center rounded-full border border-white/25 px-6 text-xs font-semibold uppercase tracking-[0.14em] text-[#F5F1E8] hover:border-[#E8C476] hover:text-[#F5D993] transition-colors"
            >
              Filter Full Menu
            </TransitionLink>
          </div>
        </div>
      </section>

      {/* Live Korean BBQ Menu Grid */}
      <section className="bg-[#09090D] py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#E8C476]">
                From the Cast-Iron Hearth · Live Pricing
              </p>
              <h2 className="mt-2 font-serif text-3xl sm:text-5xl font-semibold text-[#F5F1E8]">
                Signature Korean B.B.Q Plates
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs text-[#A1A1AA]">
              <MapPin className="h-3.5 w-3.5 text-[#E8C476]" aria-hidden="true" />
              Grătar coreean București · Sector 1
            </span>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
            {bbqItems.map((item) => (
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
                      {item.spiceLevel > 0 && (
                        <span className="inline-flex items-center gap-0.5 text-[#F8988A]">
                          {Array.from({ length: item.spiceLevel }).map((_, i) => (
                            <Flame key={i} className="h-3 w-3 fill-[#C83E2B]" aria-hidden="true" />
                          ))}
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
        </div>
      </section>

      {/* HowTo Ssam Etiquette Section */}
      <section className="cinema-defer border-t border-[#E8C476]/14 bg-[#070709] py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#E8C476]">
            Seoul Table Ritual · Ssam Etiquette
          </p>
          <h2 className="mt-2 font-serif text-3xl sm:text-5xl font-semibold text-[#F5F1E8]">
            How to Build the Perfect Korean Ssam Wrap
          </h2>
          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {BBQ_STEPS.map((step, idx) => (
              <div
                key={step.name}
                className="rounded-sm border border-white/10 bg-[#101016] p-6"
              >
                <span className="font-mono text-xs text-[#E8C476]">
                  STEP 0{idx + 1}
                </span>
                <h3 className="mt-3 font-serif text-xl font-semibold text-[#F5F1E8]">
                  {step.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">
                  {step.text}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 rounded-sm border border-[#E8C476]/22 bg-[#101016] p-6 sm:p-8">
            <div>
              <h3 className="font-serif text-2xl font-semibold text-[#F5F1E8]">
                Pair Korean BBQ with Our Artisan Sushi Bar
              </h3>
              <p className="mt-1 text-sm text-[#A1A1AA]">
                Guests craving fresh sashimi alongside bulgogi can order both at one
                table in Dorobanți.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <TransitionLink
                href="/sushi-bar-dorobanti"
                className="inline-flex h-10 items-center rounded-full border border-white/20 px-5 text-xs font-semibold uppercase tracking-[0.14em] text-[#F5F1E8] hover:border-[#E8C476] hover:text-[#F5D993]"
              >
                Sushi Bar
              </TransitionLink>
              <TransitionLink
                href="/reservations?seating=Korean+BBQ+Table"
                className="inline-flex h-10 items-center rounded-full bg-[#E8C476] px-6 text-xs font-bold uppercase tracking-[0.14em] text-[#070709] hover:bg-[#F5D993]"
              >
                Reserve BBQ Table
              </TransitionLink>
            </div>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
