"use client";

import { motion } from "framer-motion";
import { Star } from "lucide-react";
import type { Testimonial } from "@/lib/types";

interface TestimonialsSectionProps {
  testimonials: Testimonial[];
  rating: number;
}

export function TestimonialsSection({
  testimonials,
  rating,
}: TestimonialsSectionProps) {
  return (
    <section
      aria-labelledby="reviews-heading"
      className="bg-white py-20 sm:py-24 border-b border-[#E5E2DC]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#8E6B23]">
              Guest Impressions
            </p>
            <h2
              id="reviews-heading"
              className="mt-2 font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#141416]"
            >
              Beloved by Bucharest Diners
            </h2>
          </div>

          <div className="inline-flex items-center gap-3 rounded-sm border border-[#E5E2DC] bg-[#FAF8F4] px-4 py-2.5">
            <div className="flex items-center gap-0.5 text-[#D4AF6A]" aria-hidden="true">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="h-4 w-4 fill-[#D4AF6A]" />
              ))}
            </div>
            <span className="text-sm font-semibold text-[#141416] tabular-nums">
              {rating.toFixed(1)} / 5.0
            </span>
            <span className="text-xs text-[#71717A]">on Google Maps</span>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {testimonials.map((t, idx) => (
            <motion.blockquote
              key={t.id}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: idx * 0.06 }}
              className="flex flex-col justify-between rounded-sm border border-[#E5E2DC] bg-[#FAF8F4]/50 p-6"
            >
              <div>
                <div className="flex items-center gap-0.5 text-[#D4AF6A]" aria-label={`${t.rating} out of 5 stars`}>
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-[#D4AF6A]" aria-hidden="true" />
                  ))}
                </div>
                <p className="mt-4 text-sm leading-relaxed text-[#27272B]">
                  &ldquo;{t.quote}&rdquo;
                </p>
              </div>
              <footer className="mt-6 border-t border-[#E5E2DC] pt-4">
                <p className="text-sm font-semibold text-[#141416]">{t.authorName}</p>
                <p className="text-xs text-[#71717A]">
                  {t.visitType || t.source}
                </p>
              </footer>
            </motion.blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}
