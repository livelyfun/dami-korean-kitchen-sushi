"use client";

import { m, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { CINEMA_EASE, MOTION_DURATIONS, VIEWPORT_ONCE } from "@/lib/motion";
import { Cinematic3DCard } from "@/components/three/Cinematic3DCard";
import { TransitionLink } from "@/components/navigation/TransitionLink";

export function StorySection() {
  const prefersReducedMotion = useReducedMotion();
  return (
    <section
      id="story"
      aria-labelledby="story-heading"
      className="cinema-defer cinema-hearth-glow relative overflow-hidden border-t border-[#E8C476]/14 py-20 sm:py-28 text-[#F5F1E8]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <m.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT_ONCE}
            transition={{
              duration: prefersReducedMotion ? 0 : MOTION_DURATIONS.base,
              ease: CINEMA_EASE,
            }}
            className="lg:col-span-7"
          >
            <p
              lang="ko"
              className="font-[family-name:var(--font-noto-serif-kr)] text-xs tracking-[0.26em] text-[#E8C476]"
            >
              다미의 이야기 · SEOUL TO BUCHAREST
            </p>
            <h2
              id="story-heading"
              className="mt-3 font-serif text-3xl sm:text-5xl font-semibold leading-[1.08] text-[#F5F1E8]"
            >
              A Quiet Sanctuary of Korean Fermentation &amp; Sushi Craft
            </h2>
            <p className="aeo-speakable mt-6 text-sm sm:text-base leading-relaxed text-[#D4D4D8]">
              Named after the Korean word{" "}
              <em className="text-[#F5D993] not-italic font-medium">Dami</em> (다미 —
              &ldquo;abundant beauty and flavor&rdquo;), our kitchen on Strada Grigore
              Alexandrescu 106A in Bucharest&apos;s Dorobanți neighborhood honors
              patient craft: cabbage fermented in-house for 72 hours for Kimchi Jjigae,
              slow-simmered broths, and 24-hour pear-marinated Beef Bulgogi.
            </p>
            <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#A1A1AA]">
              Beside the Korean hearth stands our Sushi Bar — pairing fresh Norwegian
              salmon sashimi, flame-torched Aburi Oshi, and crisp maki rolls so every
              table near Piața Victoriei enjoys both traditions without compromise.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <TransitionLink
                href="/reservations"
                className="inline-flex h-12 items-center gap-2 rounded-full bg-gradient-to-r from-[#E8C476] to-[#D4A752] px-7 text-xs font-bold uppercase tracking-[0.14em] text-[#070709] hover:from-[#F5D993] hover:to-[#E8C476] transition-all"
              >
                Reserve Your Evening
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </TransitionLink>
              <TransitionLink
                href="/korean-dining-guide"
                className="inline-flex h-12 items-center justify-center rounded-full border border-[#F5F1E8]/25 bg-white/[0.03] px-7 text-xs font-semibold uppercase tracking-[0.14em] text-[#F5F1E8] hover:border-[#E8C476] hover:text-[#F5D993] transition-colors"
              >
                Korean Dining Guide
              </TransitionLink>
            </div>
          </m.div>

          <m.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT_ONCE}
            transition={{
              duration: prefersReducedMotion ? 0 : MOTION_DURATIONS.base,
              delay: 0.08,
              ease: CINEMA_EASE,
            }}
            className="lg:col-span-5 grid grid-cols-2 gap-4"
          >
            {[
              { value: "4.6★", label: "Google Maps Rating in Sector 1" },
              { value: "24+", label: "Korean & Sushi Dishes Daily" },
              { value: "72h", label: "House Kimchi Fermentation" },
              { value: "106A", label: "Grigore Alexandrescu, Dorobanți" },
            ].map((stat) => (
              <Cinematic3DCard
                key={stat.label}
                maxTilt={6}
                className="rounded-sm border border-[#E8C476]/22 bg-[#111118]/90 p-6 backdrop-blur-sm"
              >
                <div className="relative z-10">
                  <p className="cinema-gold-text font-serif text-3xl sm:text-4xl font-semibold tabular-nums">
                    {stat.value}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[#A1A1AA]">
                    {stat.label}
                  </p>
                </div>
              </Cinematic3DCard>
            ))}
          </m.div>
        </div>
      </div>
    </section>
  );
}
