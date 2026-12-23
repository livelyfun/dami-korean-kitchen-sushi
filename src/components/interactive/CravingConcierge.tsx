"use client";

import * as React from "react";
import { ArrowRight, Flame, Fish, Leaf, UtensilsCrossed } from "lucide-react";
import { Cinematic3DCard } from "@/components/three/Cinematic3DCard";
import { CinemaReveal } from "@/components/motion/CinemaReveal";
import { TransitionLink } from "@/components/navigation/TransitionLink";
import { cn } from "@/lib/utils";
import type { MenuItem } from "@/lib/types";

interface MoodPreset {
  id: string;
  label: string;
  ko: string;
  description: string;
  seating: string;
  menuHref: string;
  slugs: string[];
  icon: typeof Flame;
}

const MOOD_PRESETS: MoodPreset[] = [
  {
    id: "bbq-night",
    label: "Sizzling BBQ Night",
    ko: "불고기 & 소주",
    description: "Caramelized cast-iron meats, crispy mandu, and chilled Korean soju.",
    seating: "Korean BBQ Table",
    menuHref: "/korean-bbq-bucharest",
    slugs: ["beef-bulgogi", "samgyeopsal-bbq-set", "korean-soju"],
    icon: Flame,
  },
  {
    id: "office-lunch",
    label: "Quick Dorobanți Lunch",
    ko: "런치 도시락",
    description: "Mon–Fri 12:00–16:00 balanced Dosirak or Bento ready for Sector 1 breaks.",
    seating: "Indoor Dining",
    menuHref: "/lunch-special",
    slugs: ["dami-korean-dosirak-lunch-box", "sushi-bar-bento-special", "house-yuzu-roasted-barley-tea"],
    icon: UtensilsCrossed,
  },
  {
    id: "sushi-soju",
    label: "Precision Sushi & Oshi",
    ko: "스시 바",
    description: "Fresh Norwegian salmon sashimi, flame-torched oshi, and dragon rolls.",
    seating: "Sushi Counter",
    menuHref: "/sushi-bar-dorobanti",
    slugs: ["dami-sushi-oshi-platter", "norwegian-salmon-sashimi", "aburi-ebi-oshi-sushi"],
    icon: Fish,
  },
  {
    id: "plant-mild",
    label: "Plant-Forward & Mild",
    ko: "채식 & 비건",
    description: "Savory vegetable rolls, sesame glass noodles, and caffeine-free yuzu tea.",
    seating: "Quiet Corner",
    menuHref: "/menu?dietary=Vegetarian",
    slugs: ["garden-avocado-shiitake-roll", "traditional-doenjang-jjigae", "house-yuzu-roasted-barley-tea"],
    icon: Leaf,
  },
];

export function CravingConcierge({ items }: { items: MenuItem[] }) {
  const [activeId, setActiveId] = React.useState(MOOD_PRESETS[0].id);
  const activeMood = MOOD_PRESETS.find((m) => m.id === activeId) ?? MOOD_PRESETS[0];

  const matchedDishes = React.useMemo(() => {
    const bySlug = new Map(items.map((i) => [i.slug, i]));
    const picks: MenuItem[] = [];
    for (const slug of activeMood.slugs) {
      const found = bySlug.get(slug);
      if (found) picks.push(found);
    }
    // Fallback gracefully if CMS renamed slugs
    if (picks.length < 3) {
      const keywords =
        activeMood.id === "bbq-night"
          ? ["bulgogi", "samgyeopsal", "soju", "bbq"]
          : activeMood.id === "office-lunch"
            ? ["dosirak", "bento", "lunch", "yuzu"]
            : activeMood.id === "sushi-soju"
              ? ["sushi", "salmon", "oshi", "dragon"]
              : ["avocado", "doenjang", "rice", "yuzu", "veg"];
      for (const item of items) {
        if (picks.some((p) => p.slug === item.slug)) continue;
        const text = `${item.name} ${item.categoryName} ${item.dietaryTags.join(" ")}`.toLowerCase();
        if (keywords.some((kw) => text.includes(kw))) {
          picks.push(item);
          if (picks.length === 3) break;
        }
      }
    }
    return picks;
  }, [activeMood, items]);

  const estimateTotal = matchedDishes.reduce((sum, d) => sum + d.priceRon, 0);

  return (
    <section
      aria-labelledby="concierge-heading"
      className="cinema-defer border-y border-[#E8C476]/14 bg-[#0B0B10] py-16 sm:py-20"
    >
      <CinemaReveal className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#E8C476]">
              Instant Pairing Concierge · Chef&apos;s Selection
            </p>
            <h2
              id="concierge-heading"
              className="mt-2 font-serif text-3xl sm:text-4xl font-semibold text-[#F5F1E8]"
            >
              What Are You Craving Tonight?
            </h2>
          </div>
          <p className="max-w-md text-sm text-[#A1A1AA]">
            Select your mood to preview a chef-curated trio with live RON pricing and
            jump straight into the matching table or menu.
          </p>
        </div>

        {/* Mood Selector Pills */}
        <div
          role="tablist"
          aria-label="Dining mood selector"
          className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4"
        >
          {MOOD_PRESETS.map((mood) => {
            const Icon = mood.icon;
            const active = mood.id === activeMood.id;
            return (
              <button
                key={mood.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveId(mood.id)}
                className={cn(
                  "flex flex-col items-start gap-2 rounded-sm border p-4 text-left transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8C476]",
                  active
                    ? "border-[#E8C476] bg-[#18160F] shadow-[0_0_28px_-12px_rgba(232,196,118,0.4)]"
                    : "border-white/10 bg-[#101016] hover:border-[#E8C476]/40"
                )}
              >
                <div className="flex w-full items-center justify-between">
                  <Icon
                    className={cn(
                      "h-4 w-4",
                      active ? "text-[#F5D993]" : "text-[#A1A1AA]"
                    )}
                    aria-hidden="true"
                  />
                  <span
                    lang="ko"
                    className="font-[family-name:var(--font-noto-serif-kr)] text-[10px] text-[#E8C476]/80"
                  >
                    {mood.ko}
                  </span>
                </div>
                <span className="font-serif text-lg font-semibold text-[#F5F1E8]">
                  {mood.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Curated Trio Result */}
        <div className="mt-6 rounded-sm border border-[#E8C476]/22 bg-[#0F0F15] p-6 sm:p-8">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-4 space-y-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E8C476]">
                Recommended Table: {activeMood.seating}
              </p>
              <p className="text-sm leading-relaxed text-[#D4D4D8]">
                {activeMood.description}
              </p>
              {estimateTotal > 0 && (
                <p className="text-xs text-[#A1A1AA] tabular-nums">
                  Curated 3-item total:{" "}
                  <strong className="font-serif text-2xl font-semibold text-[#F5D993] ml-1">
                    {estimateTotal.toFixed(0)} lei
                  </strong>
                </p>
              )}
              <div className="flex flex-wrap gap-3 pt-2">
                <TransitionLink
                  href={`/reservations?seating=${encodeURIComponent(activeMood.seating)}`}
                  className="inline-flex h-10 items-center gap-2 rounded-full bg-gradient-to-r from-[#E8C476] to-[#D4A752] px-5 text-xs font-bold uppercase tracking-[0.14em] text-[#070709] hover:from-[#F5D993] hover:to-[#E8C476] transition-all"
                >
                  Book This Experience
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </TransitionLink>
                <TransitionLink
                  href={activeMood.menuHref}
                  className="inline-flex h-10 items-center rounded-full border border-white/15 px-4 text-xs font-semibold uppercase tracking-[0.12em] text-[#F5F1E8] hover:border-[#E8C476] hover:text-[#F5D993] transition-colors"
                >
                  Explore Guide
                </TransitionLink>
              </div>
            </div>

            <div className="lg:col-span-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {matchedDishes.map((dish, idx) => (
                <Cinematic3DCard
                  key={dish.slug}
                  maxTilt={5}
                  className="rounded-sm border border-white/10 bg-[#14141B] p-4 flex flex-col justify-between"
                >
                  <div className="relative z-10">
                    <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.16em] text-[#E8C476]">
                      <span>Course 0{idx + 1}</span>
                      <span lang="ko" className="font-[family-name:var(--font-noto-serif-kr)]">
                        {dish.nameKo}
                      </span>
                    </div>
                    <h3 className="mt-2 font-serif text-lg font-semibold text-[#F5F1E8] leading-snug">
                      {dish.name}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-xs text-[#A1A1AA]">
                      {dish.description}
                    </p>
                  </div>
                  <div className="relative z-10 mt-4 flex items-center justify-between border-t border-white/8 pt-2.5 text-xs">
                    <span className="font-semibold text-[#F5D993] tabular-nums">
                      {dish.priceRon.toFixed(0)} lei
                    </span>
                    {dish.weightGrams && (
                      <span className="text-[#8E8E93] tabular-nums">
                        {dish.weightGrams} g
                      </span>
                    )}
                  </div>
                </Cinematic3DCard>
              ))}
            </div>
          </div>
        </div>
      </CinemaReveal>
    </section>
  );
}
