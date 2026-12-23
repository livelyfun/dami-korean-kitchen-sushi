"use client";

import { m, useReducedMotion } from "framer-motion";
import { Flame, Fish, UtensilsCrossed, ArrowUpRight } from "lucide-react";
import { CINEMA_EASE, MOTION_DURATIONS, VIEWPORT_ONCE } from "@/lib/motion";
import { Cinematic3DCard } from "@/components/three/Cinematic3DCard";
import { TransitionLink } from "@/components/navigation/TransitionLink";

const pillars = [
  {
    ko: "코리안 바비큐",
    title: "Korean B.B.Q",
    subtitle: "Caramelized & Wood-Inspired Cuts",
    description:
      "Prime Beef Bulgogi marinated 24 hours in Asian pear and soy, thick-cut Samgyeopsal, and Moksal served with crisp ssam lettuce wraps, garlic, and house banchan.",
    highlight: "From 64 lei",
    href: "/korean-bbq-bucharest",
    icon: Flame,
  },
  {
    ko: "스시 바",
    title: "Sushi Bar",
    subtitle: "Precision Sashimi & Aburi Oshi",
    description:
      "Daily-filleted Norwegian salmon sashimi, torch-seared Ebi Oshi pressed sushi, and signature Dami Dragon Rolls crafted to order behind our Dorobanți counter.",
    highlight: "From 44 lei",
    href: "/sushi-bar-dorobanti",
    icon: Fish,
  },
  {
    ko: "런치 스페셜",
    title: "Lunch Special",
    subtitle: "Weekdays 12:00 – 16:00",
    description:
      "Balanced Korean Dosirak boxes and Sushi Bento platters pairing main courses, crispy mandu, steamed rice, and seasonal sides for Piața Victoriei professionals.",
    highlight: "54 – 59 lei",
    href: "/lunch-special",
    icon: UtensilsCrossed,
  },
];

export function CulinaryPillars() {
  const prefersReducedMotion = useReducedMotion();
  return (
    <section
      id="pillars"
      aria-labelledby="pillars-heading"
      className="cinema-defer border-t border-[#E8C476]/14 bg-[#070709] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#E8C476]">
              Three Culinary Worlds · One Table
            </p>
            <h2
              id="pillars-heading"
              className="mt-2 font-serif text-3xl sm:text-5xl font-semibold tracking-tight text-[#F5F1E8]"
            >
              Korean B.B.Q · Sushi Bar · Lunch
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#A1A1AA]">
            Explore dedicated guides for each kitchen tradition — from sizzling Seoul
            tabletop barbecue to flame-torched oshi sushi and Sector 1 lunch specials.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {pillars.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <m.div
                key={pillar.title}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT_ONCE}
                transition={{
                  duration: prefersReducedMotion ? 0 : MOTION_DURATIONS.base,
                  delay: idx * 0.07,
                  ease: CINEMA_EASE,
                }}
              >
                <Cinematic3DCard
                  maxTilt={7}
                  className="group flex h-full flex-col justify-between rounded-sm border border-[#E8C476]/18 bg-[#101016] p-8 hover:border-[#E8C476]/55 hover:shadow-[0_24px_55px_-22px_rgba(232,196,118,0.22)]"
                >
                  <div className="relative z-10">
                    <div className="flex items-center justify-between">
                      <div className="flex h-12 w-12 items-center justify-center rounded-sm border border-[#E8C476]/40 bg-[#E8C476]/10 text-[#F5D993]">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <span
                        lang="ko"
                        className="font-[family-name:var(--font-noto-serif-kr)] text-xs tracking-[0.18em] text-[#E8C476]"
                      >
                        {pillar.ko}
                      </span>
                    </div>

                    <h3 className="mt-6 font-serif text-3xl font-semibold text-[#F5F1E8]">
                      {pillar.title}
                    </h3>
                    <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#E8C476]">
                      {pillar.subtitle}
                    </p>
                    <p className="mt-4 text-sm leading-relaxed text-[#A1A1AA]">
                      {pillar.description}
                    </p>
                  </div>

                  <div className="relative z-10 mt-8 flex items-center justify-between border-t border-white/10 pt-5">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#F5D993] tabular-nums">
                      {pillar.highlight}
                    </span>
                    <TransitionLink
                      href={pillar.href}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#F5F1E8] group-hover:text-[#F5D993] transition-colors"
                    >
                      Explore Hub
                      <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </TransitionLink>
                  </div>
                </Cinematic3DCard>
              </m.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
