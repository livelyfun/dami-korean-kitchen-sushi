"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { HeroSlide } from "@/lib/types";

interface HeroCarouselProps {
  slides: HeroSlide[];
}

export function HeroCarousel({ slides }: HeroCarouselProps) {
  const [index, setIndex] = React.useState(0);

  const safeSlides = slides.length > 0 ? slides : [];
  const active = safeSlides[index] ?? safeSlides[0];

  React.useEffect(() => {
    if (safeSlides.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % safeSlides.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [safeSlides.length]);

  if (!active) return null;

  const prevSlide = () =>
    setIndex((prev) => (prev - 1 + safeSlides.length) % safeSlides.length);
  const nextSlide = () =>
    setIndex((prev) => (prev + 1) % safeSlides.length);

  return (
    <section
      aria-label="Featured Dami Dishes"
      className="obsidian-stone relative overflow-hidden text-white"
    >
      <div className="relative mx-auto min-h-[540px] sm:min-h-[600px] lg:min-h-[640px] max-w-7xl px-4 sm:px-6 lg:px-8 flex items-center">
        {/* Background Editorial Photography Layers */}
        {safeSlides.map((slide, i) => {
          const isCurrent = i === index;
          return (
            <div
              key={slide.slug}
              aria-hidden={!isCurrent}
              className={`absolute inset-0 transition-opacity duration-700 ${
                isCurrent ? "opacity-100 z-0" : "opacity-0 pointer-events-none -z-10"
              }`}
            >
              {/* Modern Web Guidance: LCP image gets fetchPriority="high" & no lazy; hidden slides get fetchPriority="low" + lazy */}
              <img
                src={slide.imageUrl}
                alt={slide.imageAlt}
                width={1280}
                height={720}
                fetchPriority={i === 0 ? "high" : "low"}
                loading={i === 0 ? "eager" : "lazy"}
                decoding="async"
                className="h-full w-full object-cover object-center lg:object-right opacity-85"
              />
              {/* Editorial Charcoal Scrim on the left for guaranteed WCAG AAA legibility */}
              <div className="absolute inset-0 bg-gradient-to-r from-[#141416]/95 via-[#141416]/75 to-transparent lg:via-[#141416]/60" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#141416]/70 via-transparent to-[#141416]/30" />
            </div>
          );
        })}

        {/* Left Editorial Typography Overlay */}
        <div className="relative z-10 max-w-xl py-16 sm:py-20 lg:py-24 pl-4 sm:pl-8 lg:pl-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={active.slug}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.45, ease: "easeOut" }}
            >
              <div className="mb-4 inline-flex items-center gap-2.5">
                <span className="h-px w-8 bg-[#F2CB78]" aria-hidden="true" />
                <span
                  lang="ko"
                  className="font-[family-name:var(--font-noto-serif-kr)] text-xs sm:text-sm tracking-[0.2em] text-[#F2CB78]"
                >
                  {active.eyebrowKo}
                </span>
              </div>

              <h1 className="font-serif text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold leading-[1.08] tracking-tight text-white">
                {active.title}
              </h1>

              <p className="mt-5 text-sm sm:text-base leading-relaxed text-[#E4E4E7] max-w-lg">
                {active.description}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link href={active.ctaHref}>
                  <Button variant="gold" size="lg">
                    {active.ctaLabel}
                  </Button>
                </Link>
                <Link href="/reservations">
                  <Button variant="outlineLight" size="lg">
                    Book a Table
                  </Button>
                </Link>
              </div>

              <div className="mt-8 inline-flex items-center gap-2 text-xs text-[#D4D4D8]">
                <MapPin className="h-3.5 w-3.5 text-[#F2CB78]" aria-hidden="true" />
                <span>Strada Grigore Alexandrescu 106A, Dorobanți · Bucharest</span>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Minimal Left/Right Carousel Controls */}
        {safeSlides.length > 1 && (
          <>
            <button
              type="button"
              onClick={prevSlide}
              aria-label="Previous featured dish"
              className="absolute left-2 sm:left-4 top-1/2 z-20 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full text-white/70 hover:bg-white/10 hover:text-[#F2CB78] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#F2CB78]"
            >
              <ChevronLeft className="h-7 w-7 stroke-[1.5]" />
            </button>
            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next featured dish"
              className="absolute right-2 sm:right-4 top-1/2 z-20 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full text-white/70 hover:bg-white/10 hover:text-[#F2CB78] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#F2CB78]"
            >
              <ChevronRight className="h-7 w-7 stroke-[1.5]" />
            </button>

            {/* Bottom Slide Indicators */}
            <div className="absolute bottom-6 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2.5">
              {safeSlides.map((slide, i) => (
                <button
                  key={slide.slug}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`Show slide ${i + 1}: ${slide.title}`}
                  aria-current={i === index ? "true" : undefined}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    i === index
                      ? "w-8 bg-[#F2CB78]"
                      : "w-2.5 bg-white/35 hover:bg-white/60"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
