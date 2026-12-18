import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { MenuShowcase } from "@/components/MenuShowcase";
import { Footer } from "@/components/Footer";
import { StructuredData } from "@/components/StructuredData";
import { Button } from "@/components/ui/button";
import {
  getMenuCategories,
  getMenuItems,
  getSiteSettings,
} from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Full Menu — Korean B.B.Q, Bibimbap, Sushi Bar & Lunch Specials",
  description:
    "Explore the complete menu at Dami Korean Kitchen & Sushi in Bucharest: Beef Bulgogi, Samgyeopsal, Dolsot Bibimbap, Kimchi Jjigae, Salmon Sashimi, Aburi Oshi, and Weekday Dosirak Lunch Boxes.",
  alternates: { canonical: "/menu" },
};

export default async function MenuPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const params = await searchParams;
  const [settings, categories, items] = await Promise.all([
    getSiteSettings(),
    getMenuCategories(),
    getMenuItems(),
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <StructuredData
        settings={settings}
        categories={categories}
        items={items}
        breadcrumbs={[
          { name: "Home", url: "/" },
          { name: "Menu", url: "/menu" },
        ]}
      />

      <Navbar phone={settings.phone} phoneHref={settings.phoneHref} />

      <main className="flex-1">
        <section className="obsidian-stone py-16 sm:py-20 text-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <p
                lang="ko"
                className="font-[family-name:var(--font-noto-serif-kr)] text-xs tracking-[0.24em] text-[#F2CB78]"
              >
                다미 전체 메뉴 · BUCHAREST
              </p>
              <h1 className="mt-2 font-serif text-4xl sm:text-5xl font-semibold tracking-tight">
                Korean Kitchen &amp; Sushi Menu
              </h1>
              <p className="mt-3 max-w-2xl text-sm sm:text-base text-[#D4D4D8]">
                Every dish is prepared to order on Strada Grigore Alexandrescu 106A. Prices
                are listed in Romanian Leu (RON / lei).
              </p>
            </div>
            <Link href="/reservations">
              <Button variant="gold" size="lg">
                Reserve a Table
              </Button>
            </Link>
          </div>
        </section>

        <MenuShowcase
          categories={categories}
          items={items}
          initialCategory={params.category || "all"}
        />
      </main>

      <Footer settings={settings} logoUrl={settings.logoUrl} />
    </div>
  );
}
