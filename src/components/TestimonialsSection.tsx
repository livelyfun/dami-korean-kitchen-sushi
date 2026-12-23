"use client";

import { m, useReducedMotion } from "framer-motion";
import { Star } from "lucide-react";
import { CINEMA_EASE, MOTION_DURATIONS, VIEWPORT_ONCE } from "@/lib/motion";
import { Cinematic3DCard } from "@/components/three/Cinematic3DCard";
import type { Testimonial } from "@/lib/types";

interface TestimonialsSectionProps {
  testimonials: Testimonial[];
  rating: number;
}

export function TestimonialsSection({
  testimonials,
  rating,
}: TestimonialsSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  return (
    <section
      aria-labelledby="reviews-heading"
      className="cinema-defer border-t border-[#E8C476]/14 bg-[#070709] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#E8C476]">
              Guest Impressions
            </p>
            <h2
              id="reviews-heading"
              className="mt-2 font-serif text-3xl sm:text-5xl font-semibold tracking-tight text-[#F5F1E8]"
            >
              Beloved by Bucharest Diners
            </h2>
          </div>

          <div className="inline-flex items-center gap-3 rounded-full border border-[#E8C476]/30 bg-[#121218] px-4 py-2">
            <div className="flex items-center gap-0.5 text-[#F5D993]" aria-hidden="true">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="h-3.5 w-3.5 fill-[#F5D993]" />
              ))}
            </div>
            <span className="text-sm font-semibold text-[#F5F1E8] tabular-nums">
              {rating.toFixed(1)} / 5.0
            </span>
            <span className="text-xs text-[#A1A1AA]">on Google Maps</span>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {testimonials.map((t, idx) => (
            <m.div
              key={t.id}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT_ONCE}
              transition={{
                duration: prefersReducedMotion ? 0 : MOTION_DURATIONS.base,
                delay: idx * 0.06,
                ease: CINEMA_EASE,
              }}
            >
              <Cinematic3DCard
                maxTilt={5}
                className="flex h-full flex-col justify-between rounded-sm border border-white/10 bg-[#101016] p-6 hover:border-[#E8C476]/45"
              >
                <blockquote className="relative z-10 flex h-full flex-col justify-between">
                  <div>
                    <div
                      className="flex items-center gap-0.5 text-[#F5D993]"
                      aria-label={`${t.rating} out of 5 stars`}
                    >
                      {Array.from({ length: t.rating }).map((_, i) => (
                        <Star
                          key={i}
                          className="h-3.5 w-3.5 fill-[#F5D993]"
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                    <p className="mt-4 text-sm leading-relaxed text-[#D4D4D8]">
                      &ldquo;{t.quote}&rdquo;
                    </p>
                  </div>
                  <footer className="mt-6 border-t border-white/8 pt-4">
                    <p className="text-sm font-semibold text-[#F5F1E8]">
                      {t.authorName}
                    </p>
                    <p className="text-xs text-[#A1A1AA]">
                      {t.visitType || t.source}
                    </p>
                  </footer>
                </blockquote>
              </Cinematic3DCard>
            </m.div>
          ))}
        </div>
      </div>
    </section>
  );
}
