"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import { Cinematic3DCard } from "@/components/three/Cinematic3DCard";
import type { Testimonial } from "@/lib/types";

interface TestimonialsSectionProps {
  testimonials: Testimonial[];
  rating: number;
}

const REVIEWS_PAGE_SIZE = 4;

export function TestimonialsSection({
  testimonials,
  rating,
}: TestimonialsSectionProps) {
  const [visitFilter, setVisitFilter] = React.useState("all");
  const [page, setPage] = React.useState(1);

  const visitTypes = React.useMemo(() => {
    const set = new Set<string>();
    for (const t of testimonials) {
      if (t.visitType?.trim()) set.add(t.visitType.trim());
    }
    return [...set];
  }, [testimonials]);

  const filtered = React.useMemo(() => {
    if (visitFilter === "all") return testimonials;
    return testimonials.filter((t) => t.visitType?.trim() === visitFilter);
  }, [testimonials, visitFilter]);

  const totalItems = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / REVIEWS_PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * REVIEWS_PAGE_SIZE;
  const pagedReviews = filtered.slice(startIdx, startIdx + REVIEWS_PAGE_SIZE);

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

        {visitTypes.length > 1 && testimonials.length > 4 && (
          <div
            className="mt-7 flex flex-wrap gap-2"
            role="group"
            aria-label="Filter reviews by visit type"
          >
            <button
              type="button"
              onClick={() => {
                setVisitFilter("all");
                setPage(1);
              }}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                visitFilter === "all"
                  ? "border-[#E8C476] bg-[#E8C476] text-[#070709]"
                  : "border-white/15 bg-white/[0.03] text-[#D4D4D8] hover:border-[#E8C476]/50 hover:text-[#F5D993]"
              }`}
            >
              All Reviews ({testimonials.length})
            </button>
            {visitTypes.map((vt) => (
              <button
                key={vt}
                type="button"
                onClick={() => {
                  setVisitFilter(vt);
                  setPage(1);
                }}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  visitFilter === vt
                    ? "border-[#E8C476] bg-[#E8C476] text-[#070709]"
                    : "border-white/15 bg-white/[0.03] text-[#D4D4D8] hover:border-[#E8C476]/50 hover:text-[#F5D993]"
                }`}
              >
                {vt}
              </button>
            ))}
          </div>
        )}

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {pagedReviews.map((t) => (
            <Cinematic3DCard
              key={t.id}
              maxTilt={5}
              className="flex h-full flex-col justify-between rounded-sm border border-white/10 bg-[#101016] p-6 hover:border-[#E8C476]/45"
            >
              <figure className="relative z-10 flex h-full flex-col justify-between">
                <blockquote>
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
                </blockquote>
                <figcaption className="mt-6 border-t border-white/8 pt-4">
                  <p className="text-sm font-semibold text-[#F5F1E8]">
                    {t.authorName}
                  </p>
                  <p className="text-xs text-[#A1A1AA]">
                    {t.visitType || t.source}
                  </p>
                </figcaption>
              </figure>
            </Cinematic3DCard>
          ))}
        </div>

        {totalItems > REVIEWS_PAGE_SIZE && (
          <div className="mt-8 flex items-center justify-between gap-4 border-t border-white/10 pt-5 text-xs text-[#A1A1AA]">
            <span>
              Page <strong className="text-[#F5F1E8]">{safePage}</strong> of{" "}
              <strong className="text-[#F5F1E8]">{totalPages}</strong> ({totalItems} reviews)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-[#101016] px-3.5 py-1.5 font-semibold text-[#F5F1E8] hover:border-[#E8C476] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Prev
              </button>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-[#101016] px-3.5 py-1.5 font-semibold text-[#F5F1E8] hover:border-[#E8C476] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
