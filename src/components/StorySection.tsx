"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export function StorySection() {
  return (
    <section
      id="story"
      aria-labelledby="story-heading"
      className="obsidian-stone relative overflow-hidden py-20 sm:py-24 text-white"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-7"
          >
            <p
              lang="ko"
              className="font-[family-name:var(--font-noto-serif-kr)] text-xs tracking-[0.26em] text-[#F2CB78]"
            >
              다미의 이야기 · SEOUL TO BUCHAREST
            </p>
            <h2
              id="story-heading"
              className="mt-3 font-serif text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold leading-tight text-white"
            >
              A Quiet Sanctuary of Korean Fermentation &amp; Sushi Craft
            </h2>
            <p className="mt-5 text-sm sm:text-base leading-relaxed text-[#D4D4D8]">
              Named after the Korean word <em className="text-[#F2CB78] not-italic font-medium">Dami</em> (다미 —
              &ldquo;abundant beauty and flavor&rdquo;), our kitchen on Strada Grigore Alexandrescu
              honors patient Korean craft: cabbage fermented in-house for Kimchi Jjigae,
              slow-simmered broths, and 24-hour pear-marinated Beef Bulgogi.
            </p>
            <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#D4D4D8]">
              Beside the Korean hearth stands our Sushi Bar — pairing fresh Norwegian
              salmon sashimi, flame-torched Aburi Oshi, and crisp maki rolls so every
              table in Dorobanți enjoys both traditions without compromise.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link href="/reservations">
                <Button variant="gold" size="lg">
                  Reserve Your Evening
                </Button>
              </Link>
              <Link href="/menu">
                <Button variant="outlineLight" size="lg">
                  Browse Full Menu
                </Button>
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-5 grid grid-cols-2 gap-4"
          >
            {[
              { value: "4.6★", label: "Google Maps Rating in Sector 1" },
              { value: "24+", label: "Korean & Sushi Dishes Daily" },
              { value: "72h", label: "House Kimchi Fermentation" },
              { value: "106A", label: "Grigore Alexandrescu, Dorobanți" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-sm border border-white/10 bg-white/[0.04] p-6 backdrop-blur-xs"
              >
                <p className="font-serif text-3xl sm:text-4xl font-semibold text-[#F2CB78]">
                  {stat.value}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[#A1A1AA]">
                  {stat.label}
                </p>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
