"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import type { MenuItem } from "@/lib/types";

interface SignatureDishesProps {
  dishes: MenuItem[];
}

export function SignatureDishes({ dishes }: SignatureDishesProps) {
  return (
    <section
      id="signatures"
      aria-labelledby="signatures-heading"
      className="relative overflow-hidden bg-white py-20 sm:py-24"
    >
      {/* Subtle Warm Sand Diagonal Panel inspired by Korean editorial reference */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 hidden w-[36%] bg-[#F7F4EE] lg:block"
        style={{ clipPath: "polygon(18% 0, 100% 0, 100% 100%, 0% 100%)" }}
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Centered Header */}
        <div className="mx-auto max-w-2xl text-center">
          <p
            lang="ko"
            className="font-[family-name:var(--font-noto-serif-kr)] text-xs tracking-[0.26em] text-[#9A742B] uppercase"
          >
            다미 대표 메뉴
          </p>
          <h2
            id="signatures-heading"
            className="mt-2 font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#141416]"
          >
            Signature Dishes of Dami
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#52525B]">
            From slow-fermented Seoul stews and caramelized Korean B.B.Q to precision-cut
            artisan sushi, plated daily in Bucharest.
          </p>
        </div>

        {/* 4-Column Circular Plate Showcase */}
        <div className="mt-14 grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {dishes.map((dish, idx) => (
            <motion.article
              key={dish.slug}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: idx * 0.08 }}
              className="group flex flex-col items-center text-center"
            >
              <Link
                href={`/menu?category=${dish.categorySlug}`}
                className="relative mb-6 block h-52 w-52 sm:h-56 sm:w-56 overflow-hidden rounded-full bg-white shadow-[0_18px_40px_-18px_rgba(20,20,22,0.22)] ring-1 ring-[#E5E2DC] transition-transform duration-300 group-hover:-translate-y-1"
              >
                {dish.imageUrl ? (
                  <img
                    src={dish.imageUrl}
                    alt={dish.imageAlt || dish.name}
                    width={448}
                    height={448}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-[#1D1D1F] text-[#F2CB78] font-serif text-xl">
                    {dish.nameKo}
                  </div>
                )}
              </Link>

              <span
                lang="ko"
                className="font-[family-name:var(--font-noto-serif-kr)] text-xs tracking-[0.18em] text-[#8E6B23]"
              >
                {dish.nameKo}
              </span>

              <h3 className="mt-1 font-serif text-xl font-semibold text-[#141416]">
                {dish.name}
              </h3>

              <p className="mt-2 line-clamp-2 max-w-[260px] text-xs sm:text-sm leading-relaxed text-[#52525B]">
                {dish.description}
              </p>

              <p className="mt-3 text-sm font-semibold tracking-wide text-[#141416] tabular-nums">
                {dish.priceRon.toFixed(0)} lei
              </p>
            </motion.article>
          ))}
        </div>

        <div className="mt-14 text-center">
          <Link
            href="/menu"
            className="inline-flex items-center gap-2 border-b border-[#141416] pb-1 text-sm font-semibold tracking-wide text-[#141416] transition-colors hover:border-[#9A742B] hover:text-[#9A742B]"
          >
            View Complete Menu (24+ Dishes)
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
