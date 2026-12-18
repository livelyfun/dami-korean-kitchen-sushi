"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Flame, Fish, UtensilsCrossed, ArrowUpRight } from "lucide-react";

const pillars = [
  {
    ko: "코리안 바비큐",
    title: "Korean B.B.Q",
    subtitle: "Caramelized & Wood-Inspired Cuts",
    description:
      "Prime Beef Bulgogi marinated in Asian pear and soy, thick-cut Samgyeopsal, and Moksal served with crisp ssam lettuce wraps, garlic, and house banchan.",
    highlight: "From 70 lei",
    href: "/menu?category=korean-bbq",
    icon: Flame,
  },
  {
    ko: "스시 바",
    title: "Sushi Bar",
    subtitle: "Precision Sashimi & Aburi Oshi",
    description:
      "Daily-filleted Norwegian salmon sashimi, torch-seared Ebi Oshi pressed sushi, and signature Dami Dragon Rolls crafted to order.",
    highlight: "From 44 lei",
    href: "/menu?category=sushi-bar",
    icon: Fish,
  },
  {
    ko: "런치 스페셜",
    title: "Lunch Special",
    subtitle: "Weekdays 12:00 – 16:00",
    description:
      "Balanced Korean Dosirak boxes and Sushi Bento platters pairing main courses, crispy mandu, steamed rice, and seasonal sides for Sector 1 professionals.",
    highlight: "54 – 59 lei",
    href: "/menu?category=lunch-specials",
    icon: UtensilsCrossed,
  },
];

export function CulinaryPillars() {
  return (
    <section
      id="pillars"
      aria-labelledby="pillars-heading"
      className="border-y border-[#E5E2DC] bg-[#FAF8F4] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#8E6B23]">
              Three Culinary Worlds · One Table
            </p>
            <h2
              id="pillars-heading"
              className="mt-2 font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#141416]"
            >
              Korean B.B.Q · Sushi Bar · Lunch Special
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#52525B]">
            Dami brings together the warmth of a traditional Seoul kitchen and the razor-sharp
            craft of a Tokyo-inspired sushi counter in Dorobanți.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {pillars.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <motion.div
                key={pillar.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                className="group flex flex-col justify-between rounded-sm border border-[#E5E2DC] bg-white p-8 transition-all duration-200 hover:border-[#D4AF6A] hover:shadow-[0_14px_34px_-18px_rgba(20,20,22,0.18)]"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-sm bg-[#141416] text-[#F2CB78]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <span
                      lang="ko"
                      className="font-[family-name:var(--font-noto-serif-kr)] text-xs tracking-[0.16em] text-[#8E6B23]"
                    >
                      {pillar.ko}
                    </span>
                  </div>

                  <h3 className="mt-6 font-serif text-2xl font-semibold text-[#141416]">
                    {pillar.title}
                  </h3>
                  <p className="mt-1 text-xs font-medium uppercase tracking-[0.15em] text-[#8E6B23]">
                    {pillar.subtitle}
                  </p>
                  <p className="mt-4 text-sm leading-relaxed text-[#52525B]">
                    {pillar.description}
                  </p>
                </div>

                <div className="mt-8 flex items-center justify-between border-t border-[#F0EDE6] pt-5">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#141416]">
                    {pillar.highlight}
                  </span>
                  <Link
                    href={pillar.href}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#141416] group-hover:text-[#9A742B] transition-colors"
                  >
                    Explore
                    <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </Link>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
