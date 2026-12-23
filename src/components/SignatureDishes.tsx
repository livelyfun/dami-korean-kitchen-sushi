"use client";

import * as React from "react";
import Image from "next/image";
import { ArrowRight, Film, Flame, Fish, Sparkles } from "lucide-react";
import { SpatialDishCarousel3D } from "@/components/three/SpatialDishCarousel3D";
import { DishQuickViewDialog } from "@/components/interactive/DishQuickViewDialog";
import { Cinematic3DCard } from "@/components/three/Cinematic3DCard";
import { LazyVideo } from "@/components/media/LazyVideo";
import { CinemaReveal } from "@/components/motion/CinemaReveal";
import { TransitionLink } from "@/components/navigation/TransitionLink";
import { getVerifiedVideoUrl } from "@/lib/motion";
import type { MenuItem } from "@/lib/types";

interface SignatureDishesProps {
  dishes: MenuItem[];
  signatureVideoUrl?: string;
}

const CRAFT_CHAPTERS = [
  {
    ko: "72시간 숙성",
    title: "72-Hour Aged Kimchi",
    detail: "House-salted napa cabbage fermented with gochugaru, ginger & garlic for Kimchi Jjigae.",
    image: "/images/dish-kimchi-jjigae.jpg",
    alt: "Slow-simmered Kimchi Jjigae crafted with 72-hour aged kimchi",
    icon: Sparkles,
    href: "/korean-dining-guide#fermentation",
  },
  {
    ko: "배 양념 숙성",
    title: "24-Hour Pear Bulgogi",
    detail: "Asian pear enzymes tenderize prime sliced beef overnight with toasted sesame & soy.",
    image: "/images/dish-bulgogi.jpg",
    alt: "Caramelized prime Beef Bulgogi plated at Dami Bucharest",
    icon: Flame,
    href: "/korean-bbq-bucharest",
  },
  {
    ko: "아부리 오시",
    title: "Flame-Torched Aburi Oshi",
    detail: "Fresh Norwegian salmon sashimi and pressed oshi seared with yuzu-miso glaze to order.",
    image: "/images/dish-sushi-platter.jpg",
    alt: "Dami Signature Sushi and flame-torched Aburi Oshi platter",
    icon: Fish,
    href: "/sushi-bar-dorobanti",
  },
];

export function SignatureDishes({
  dishes,
  signatureVideoUrl,
}: SignatureDishesProps) {
  const [selectedDish, setSelectedDish] = React.useState<MenuItem | null>(null);
  const verifiedCraftVideo = getVerifiedVideoUrl(signatureVideoUrl);

  return (
    <section
      id="signatures"
      aria-labelledby="signatures-heading"
      className="cinema-stage relative overflow-hidden border-t border-[#E8C476]/14 py-20 sm:py-28"
    >
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Centered Header */}
        <CinemaReveal className="mx-auto max-w-2xl text-center">
          <p
            lang="ko"
            className="font-[family-name:var(--font-noto-serif-kr)] text-xs tracking-[0.28em] text-[#E8C476] uppercase"
          >
            다미 대표 메뉴 · 3D SHOWCASE
          </p>
          <h2
            id="signatures-heading"
            className="mt-2 font-serif text-3xl sm:text-5xl font-semibold tracking-tight text-[#F5F1E8]"
          >
            Signature Dishes of Dami
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#A1A1AA]">
            Drag, click, or use arrow keys to orbit our four signature courses in 3D —
            then click any center plate to inspect full craft notes and RON pricing.
          </p>
        </CinemaReveal>

        {/* Interactive 3D Spatial Revolving Dish Stage */}
        <div className="mt-10 sm:mt-14">
          <SpatialDishCarousel3D
            dishes={dishes}
            onInspect={(dish) => setSelectedDish(dish)}
          />
        </div>

        {/* Genuine Video Reel (when uploaded) OR Editorial Craft Provenance Triptych */}
        <CinemaReveal delay={0.08} className="mt-20">
          {verifiedCraftVideo ? (
            <div className="rounded-sm border border-[#E8C476]/22 bg-[#0D0D13] p-6 sm:p-9 shadow-[0_30px_70px_-30px_rgba(0,0,0,0.92)]">
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-5 space-y-4">
                  <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E8C476]">
                    <Film className="h-4 w-4" aria-hidden="true" />
                    Kitchen Craft Film
                  </div>
                  <h3 className="font-serif text-2xl sm:text-4xl font-semibold leading-tight text-[#F5F1E8]">
                    From 72-Hour Aged Kimchi to Flame-Torched Aburi Oshi
                  </h3>
                  <p className="text-sm leading-relaxed text-[#A1A1AA]">
                    Authentic kitchen preparation filmed fresh at Strada Grigore
                    Alexandrescu 106A, Dorobanți.
                  </p>
                  <TransitionLink
                    href="/menu"
                    className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#E8C476] to-[#D4A752] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-[#070709] hover:from-[#F5D993] hover:to-[#E8C476] transition-all"
                  >
                    View Full Menu (24+ Dishes)
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </TransitionLink>
                </div>
                <div className="lg:col-span-7">
                  <LazyVideo
                    src={verifiedCraftVideo}
                    poster="/images/videos/poster-signature.jpg"
                    posterAlt="Dami Signature Dishes kitchen craft film"
                    ariaLabel="Dami Signature Dishes kitchen craft film"
                    eyebrow="Play Kitchen Film"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-sm border border-[#E8C476]/22 bg-[#0D0D13] p-6 sm:p-10 shadow-[0_30px_70px_-30px_rgba(0,0,0,0.92)]">
              <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                <div className="max-w-xl">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#E8C476]">
                    Culinary Provenance · Crafted From Scratch
                  </p>
                  <h3 className="mt-2 font-serif text-2xl sm:text-4xl font-semibold leading-tight text-[#F5F1E8]">
                    Three Rituals Behind Every Plate
                  </h3>
                </div>
                <TransitionLink
                  href="/menu"
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#E8C476] to-[#D4A752] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-[#070709] hover:from-[#F5D993] hover:to-[#E8C476] transition-all self-start md:self-auto"
                >
                  View Full Menu
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </TransitionLink>
              </div>

              <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
                {CRAFT_CHAPTERS.map((ch) => {
                  const Icon = ch.icon;
                  return (
                    <Cinematic3DCard
                      key={ch.title}
                      maxTilt={5}
                      className="group rounded-sm border border-white/10 bg-[#121218] p-5 hover:border-[#E8C476]/45"
                    >
                      <TransitionLink
                        href={ch.href}
                        className="relative z-10 flex h-full flex-col gap-4"
                      >
                        <div className="relative mx-auto aspect-square w-36 overflow-hidden rounded-full border border-[#E8C476]/35 bg-[#09090D] shadow-[0_18px_40px_-18px_rgba(0,0,0,0.9)]">
                          <Image
                            src={ch.image}
                            alt={ch.alt}
                            fill
                            sizes="144px"
                            loading="lazy"
                            className="object-cover transition-transform duration-700 group-hover:scale-108 brightness-[0.94] contrast-[1.05]"
                          />
                        </div>
                        <div className="text-center space-y-1.5">
                          <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#E8C476]">
                            <Icon className="h-3 w-3" aria-hidden="true" />
                            <span
                              lang="ko"
                              className="font-[family-name:var(--font-noto-serif-kr)] tracking-[0.16em]"
                            >
                              {ch.ko}
                            </span>
                          </div>
                          <h4 className="font-serif text-xl font-semibold text-[#F5F1E8] group-hover:text-[#F5D993] transition-colors">
                            {ch.title}
                          </h4>
                          <p className="text-xs leading-relaxed text-[#A1A1AA]">
                            {ch.detail}
                          </p>
                        </div>
                      </TransitionLink>
                    </Cinematic3DCard>
                  );
                })}
              </div>
            </div>
          )}
        </CinemaReveal>
      </div>

      {/* Native <dialog> Dish Quick View */}
      <DishQuickViewDialog
        dish={selectedDish}
        onClose={() => setSelectedDish(null)}
      />
    </section>
  );
}
