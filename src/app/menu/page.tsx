import { Suspense } from "react";
import type { Metadata } from "next";
import { PublicShell } from "@/components/layout/PublicShell";
import { MenuShowcase } from "@/components/MenuShowcase";
import { MenuClientWrapper } from "@/components/menu/MenuClientWrapper";
import { StructuredData } from "@/components/StructuredData";
import { SmartImage } from "@/components/media/SmartImage";
import { cdnAsset } from "@/lib/media";
import Link from "next/link";
import {
  getMenuCategories,
  getMenuItems,
  getSiteSettings,
} from "@/lib/queries";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Full Menu — Korean B.B.Q, Bibimbap, Sushi Bar & Lunch Specials",
  description:
    "Explore the complete menu at Dami Korean Kitchen & Sushi in Bucharest (Dorobanți / Piața Victoriei): Beef Bulgogi, Samgyeopsal, Dolsot Bibimbap, Kimchi Jjigae, Salmon Sashimi, Aburi Oshi, and Weekday Dosirak Lunch Boxes. Meniu restaurant coreean și sushi București.",
  keywords: [
    "Dami menu Bucharest",
    "Korean BBQ prices Bucharest",
    "Meniu restaurant coreean Bucuresti",
    "Sushi Bar Dorobanti menu",
    "Vegan Korean food Bucharest",
    "Weekday Dosirak lunch Bucharest",
  ],
  alternates: { canonical: "/menu" },
};

export default async function MenuPage() {
  const [settings, categories, items] = await Promise.all([
    getSiteSettings(),
    getMenuCategories(),
    getMenuItems(),
  ]);

  return (
    <PublicShell settings={settings}>
      <StructuredData
        settings={settings}
        categories={categories}
        items={items}
        breadcrumbs={[
          { name: "Home", url: "/" },
          { name: "Menu", url: "/menu" },
        ]}
        includeVideos={false}
      />

      <section className="relative overflow-hidden border-b border-[#E8C476]/14 pt-32 pb-16 sm:pt-36 sm:pb-20 text-[#F5F1E8]">
        <SmartImage
          src={cdnAsset("hero-bibimbap.jpg")}
          alt="Sizzling stone-pot Dolsot Bibimbap served at Dami Korean Kitchen & Sushi Bucharest"
          fill
          priority
          fetchPriority="high"
          sizes="100vw"
          className="object-cover opacity-38"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#070709] via-[#070709]/84 to-[#070709]/58"
        />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p
              lang="ko"
              className="font-[family-name:var(--font-noto-serif-kr)] text-xs tracking-[0.26em] text-[#E8C476]"
            >
              다미 전체 메뉴 · BUCHAREST
            </p>
            <h1 className="mt-2 font-serif text-4xl sm:text-6xl font-semibold tracking-tight text-[#F5F1E8]">
              Korean Kitchen &amp; Sushi Menu
            </h1>
            <p className="aeo-speakable mt-4 max-w-2xl text-sm sm:text-base text-[#A1A1AA]">
              Every dish is prepared to order on Strada Grigore Alexandrescu 106A,
              Dorobanți. Filter by category, dietary preference, or spice level — prices
              in Romanian Leu (RON / lei) from 13 lei to 115 lei.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/korean-dining-guide"
              className="inline-flex h-11 items-center rounded-full border border-white/20 px-5 text-xs font-semibold uppercase tracking-[0.14em] text-[#F5F1E8] hover:border-[#E8C476] hover:text-[#F5D993] transition-colors"
            >
              Dish Glossary
            </Link>
            <Link
              href="/reservations"
              className="inline-flex h-11 items-center rounded-full bg-gradient-to-r from-[#E8C476] to-[#D4A752] px-6 text-xs font-bold uppercase tracking-[0.14em] text-[#070709] hover:from-[#F5D993] hover:to-[#E8C476] transition-all"
            >
              Reserve a Table
            </Link>
          </div>
        </div>
      </section>

      <Suspense
        fallback={<MenuShowcase categories={categories} items={items} />}
      >
        <MenuClientWrapper categories={categories} items={items} />
      </Suspense>
    </PublicShell>
  );
}
