"use client";

import * as React from "react";
import { useReducedMotion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Flame,
  Sparkles,
} from "lucide-react";
import { SmartImage } from "@/components/media/SmartImage";
import { TransitionLink } from "@/components/navigation/TransitionLink";
import type { MenuItem } from "@/lib/types";

interface SpatialDishCarousel3DProps {
  dishes: MenuItem[];
  onInspect: (dish: MenuItem) => void;
}

/**
 * Interactive 3D Revolving Signature Dish Stage.
 * Uses CSS perspective + preserve-3d (rotateY + translateZ) on GPU compositor.
 * Automatically presents a clean static 4-column showcase under reduced motion.
 */
export function SpatialDishCarousel3D({
  dishes,
  onInspect,
}: SpatialDishCarousel3DProps) {
  const prefersReduced = useReducedMotion();
  const [activeIndex, setActiveIndex] = React.useState(0);
  const dragStartX = React.useRef<number | null>(null);

  const count = dishes.length;
  if (count === 0) return null;

  const activeDish = dishes[activeIndex % count];
  const stepAngle = 360 / count;

  const prev = () => setActiveIndex((i) => (i - 1 + count) % count);
  const next = () => setActiveIndex((i) => (i + 1) % count);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      prev();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      next();
    }
  };

  if (prefersReduced) {
    return (
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {dishes.map((dish) => (
          <article
            key={dish.slug}
            className="flex flex-col items-center rounded-sm border border-[#E8C476]/20 bg-[#121218] p-6 text-center"
          >
            <button
              type="button"
              onClick={() => onInspect(dish)}
              className="relative mb-5 h-44 w-44 overflow-hidden rounded-full border border-[#E8C476]/35 cursor-pointer"
            >
              {dish.imageUrl ? (
                <SmartImage
                  src={dish.imageUrl}
                  alt={dish.imageAlt || dish.name}
                  fill
                  quality={75}
                  sizes="176px"
                  loading="lazy"
                  className="object-cover"
                />
              ) : (
                <span className="flex h-full w-full items-center justify-center bg-[#181820] font-serif text-lg text-[#F5D993]">
                  {dish.nameKo}
                </span>
              )}
            </button>
            <span
              lang="ko"
              className="font-[family-name:var(--font-noto-serif-kr)] text-xs text-[#E8C476]"
            >
              {dish.nameKo}
            </span>
            <h3 className="mt-1 font-serif text-xl font-semibold text-[#F5F1E8]">
              {dish.name}
            </h3>
            <p className="mt-2 line-clamp-2 text-xs text-[#A1A1AA]">
              {dish.description}
            </p>
            <p className="mt-3 text-sm font-semibold text-[#F5D993] tabular-nums">
              {dish.priceRon.toFixed(0)} lei
            </p>
          </article>
        ))}
      </div>
    );
  }

  return (
    <div
      className="relative select-none"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      aria-roledescription="carousel"
      aria-label="Signature dishes 3D stage. Use left and right arrow keys to orbit."
    >
      {/* Orbital 3D Ring */}
      <div
        className="spatial-perspective relative mx-auto flex h-[340px] sm:h-[400px] w-full max-w-4xl items-center justify-center overflow-visible"
        onPointerDown={(e) => {
          dragStartX.current = e.clientX;
        }}
        onPointerUp={(e) => {
          if (dragStartX.current === null) return;
          const dx = e.clientX - dragStartX.current;
          if (dx > 40) prev();
          else if (dx < -40) next();
          dragStartX.current = null;
        }}
      >
        {/* Ambient Golden Stage Floor Halo */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-4 left-1/2 h-24 w-[82%] max-w-xl -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(232,196,118,0.22),transparent_72%)] blur-xl"
        />

        <div className="spatial-ring relative h-64 w-64 sm:h-72 sm:w-72">
          {dishes.map((dish, idx) => {
            const offset = ((idx - activeIndex) % count + count) % count;
            // Map to [-floor(count/2)..ceil(count/2)] for closest visual depth
            const signed = offset > count / 2 ? offset - count : offset;
            const angle = signed * stepAngle;
            const isFront = signed === 0;
            const absSigned = Math.abs(signed);

            const translateX = signed * (count <= 4 ? 195 : 170);
            const translateZ = isFront ? 140 : -absSigned * 110;
            const rotateY = -signed * 28;
            const scale = isFront ? 1.06 : Math.max(0.68, 0.9 - absSigned * 0.14);
            const opacity = isFront ? 1 : Math.max(0.28, 0.72 - absSigned * 0.22);

            return (
              <div
                key={dish.slug}
                style={{
                  transform: `translate3d(${translateX}px, ${isFront ? -10 : 12}px, ${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                  opacity,
                  zIndex: isFront ? 30 : 20 - absSigned * 5,
                  transition:
                    "transform 680ms cubic-bezier(0.22, 1, 0.36, 1), opacity 520ms ease",
                }}
                data-angle={angle}
                className="absolute inset-0 flex items-center justify-center"
              >
                <button
                  type="button"
                  onClick={() => (isFront ? onInspect(dish) : setActiveIndex(idx))}
                  aria-label={
                    isFront
                      ? `Inspect ${dish.name} details`
                      : `Focus ${dish.name} in 3D stage`
                  }
                  className={`group relative h-56 w-56 sm:h-68 sm:w-68 overflow-hidden rounded-full cursor-pointer transition-shadow duration-500 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F5D993] ${
                    isFront
                      ? "border-2 border-[#E8C476]/85 shadow-[0_0_65px_-12px_rgba(232,196,118,0.45),0_28px_55px_-18px_rgba(0,0,0,0.9)]"
                      : "border border-white/15 shadow-[0_24px_45px_-20px_rgba(0,0,0,0.85)] hover:border-[#E8C476]/55"
                  }`}
                >
                  {dish.imageUrl ? (
                    <SmartImage
                      src={dish.imageUrl}
                      alt={dish.imageAlt || dish.name}
                      fill
                      quality={75}
                      sizes="(max-width: 640px) 224px, 272px"
                      loading="lazy"
                      className={`object-cover transition-transform duration-700 ${
                        isFront ? "group-hover:scale-108" : "grayscale-[25%]"
                      }`}
                    />
                  ) : (
                    <span className="flex h-full w-full items-center justify-center bg-[#15151C] font-serif text-xl text-[#F5D993]">
                      {dish.nameKo}
                    </span>
                  )}

                  {/* Subtle obsidian rim vignette */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-inset ring-white/10 bg-[radial-gradient(circle_at_center,transparent_58%,rgba(7,7,9,0.55)_100%)]"
                  />

                  {isFront && (
                    <span className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 rounded-full border border-[#E8C476]/60 bg-[#070709]/80 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#F5D993] opacity-0 backdrop-blur-md transition-opacity duration-300 group-hover:opacity-100">
                      <Eye className="h-3 w-3" aria-hidden="true" />
                      Inspect Plate
                    </span>
                  )}
                </button>
              </div>
            );
          })}
        </div>

        {/* Left / Right Orbital Triggers */}
        <button
          type="button"
          onClick={prev}
          aria-label="Orbit to previous signature dish"
          className="absolute left-0 sm:left-4 top-1/2 z-40 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full border border-[#E8C476]/35 bg-[#0E0E13]/85 text-[#F5F1E8] backdrop-blur-md transition-all hover:border-[#F5D993] hover:bg-[#E8C476] hover:text-[#070709] cursor-pointer"
        >
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={next}
          aria-label="Orbit to next signature dish"
          className="absolute right-0 sm:right-4 top-1/2 z-40 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full border border-[#E8C476]/35 bg-[#0E0E13]/85 text-[#F5F1E8] backdrop-blur-md transition-all hover:border-[#F5D993] hover:bg-[#E8C476] hover:text-[#070709] cursor-pointer"
        >
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Focused Dish HUD */}
      <div className="mx-auto mt-2 max-w-xl rounded-sm border border-[#E8C476]/22 bg-[#101016]/90 p-6 sm:p-7 text-center backdrop-blur-md shadow-[0_24px_60px_-30px_rgba(0,0,0,0.9)]">
        <div className="inline-flex flex-wrap items-center justify-center gap-2.5 text-xs">
          <span
            lang="ko"
            className="font-[family-name:var(--font-noto-serif-kr)] tracking-[0.2em] text-[#E8C476]"
          >
            {activeDish.nameKo}
          </span>
          <span className="text-white/25">·</span>
          <span className="inline-flex items-center gap-1 text-[11px] font-medium uppercase tracking-[0.14em] text-[#F5D993]">
            <Sparkles className="h-3 w-3" aria-hidden="true" />
            {activeDish.categoryName}
          </span>
          {activeDish.spiceLevel > 0 && (
            <>
              <span className="text-white/25">·</span>
              <span
                className="inline-flex items-center gap-0.5 text-[#F8988A]"
                aria-label={`Spice level ${activeDish.spiceLevel} of 3`}
              >
                {Array.from({ length: activeDish.spiceLevel }).map((_, i) => (
                  <Flame key={i} className="h-3 w-3 fill-[#C83E2B] text-[#E85D4A]" aria-hidden="true" />
                ))}
              </span>
            </>
          )}
        </div>

        <h3 className="mt-2 font-serif text-3xl sm:text-4xl font-semibold text-[#F5F1E8]">
          {activeDish.name}
        </h3>

        <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA]">
          {activeDish.description}
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-4">
          <span className="font-serif text-2xl font-semibold text-[#F5D993] tabular-nums">
            {activeDish.priceRon.toFixed(0)} lei
          </span>
          {activeDish.weightGrams && (
            <span className="rounded-full border border-white/12 px-2.5 py-0.5 text-[11px] text-[#A1A1AA] tabular-nums">
              {activeDish.weightGrams} g
            </span>
          )}
          <button
            type="button"
            onClick={() => onInspect(activeDish)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E8C476]/55 bg-[#E8C476]/12 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#F5D993] hover:bg-[#E8C476] hover:text-[#070709] transition-colors cursor-pointer"
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            Inspect Craft
          </button>
          <TransitionLink
            href={`/menu?category=${activeDish.categorySlug}`}
            className="text-xs font-semibold uppercase tracking-[0.14em] text-[#D4D4D8] hover:text-[#F5D993] transition-colors"
          >
            Explore Category →
          </TransitionLink>
        </div>

        {/* Orbital Selector Pills */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2 border-t border-white/8 pt-4">
          {dishes.map((dish, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={dish.slug}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-current={active ? "true" : undefined}
                className={`rounded-full px-3 py-1 text-[11px] font-medium transition-all cursor-pointer ${
                  active
                    ? "bg-[#E8C476] text-[#070709] font-semibold"
                    : "border border-white/10 text-[#A1A1AA] hover:border-[#E8C476]/45 hover:text-[#F5F1E8]"
                }`}
              >
                0{idx + 1} · {dish.name.split(" ")[0]}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
