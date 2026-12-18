"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Flame, Search, Sparkles } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import type { MenuCategory, MenuItem } from "@/lib/types";

interface MenuShowcaseProps {
  categories: MenuCategory[];
  items: MenuItem[];
  initialCategory?: string;
}

const dietaryFilters = [
  { id: "all", label: "All Dishes" },
  { id: "Vegetarian", label: "Vegetarian" },
  { id: "Vegan", label: "Vegan" },
  { id: "Gluten-Free", label: "Gluten-Free" },
];

export function MenuShowcase({
  categories,
  items,
  initialCategory = "all",
}: MenuShowcaseProps) {
  const validInitial =
    initialCategory === "all" ||
    categories.some((c) => c.slug === initialCategory)
      ? initialCategory
      : "all";

  const [activeTab, setActiveTab] = React.useState(validInitial);
  const [dietary, setDietary] = React.useState("all");
  const [query, setQuery] = React.useState("");

  const filteredItems = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (activeTab !== "all" && item.categorySlug !== activeTab) return false;
      if (
        dietary !== "all" &&
        !item.dietaryTags.some((t) =>
          t.toLowerCase().includes(dietary.toLowerCase())
        )
      ) {
        return false;
      }
      if (q) {
        const hay = `${item.name} ${item.nameKo} ${item.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [items, activeTab, dietary, query]);

  return (
    <section
      id="menu"
      aria-labelledby="menu-showcase-heading"
      className="bg-white py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p
              lang="ko"
              className="font-[family-name:var(--font-noto-serif-kr)] text-xs tracking-[0.24em] text-[#9A742B]"
            >
              다미 차림표 · MENU
            </p>
            <h2
              id="menu-showcase-heading"
              className="mt-2 font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#141416]"
            >
              Crafted Daily from Scratch
            </h2>
          </div>

          {/* Search & Dietary Filters */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative w-full sm:w-64">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#71717A]"
                aria-hidden="true"
              />
              <Input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search bulgogi, sushi, kimchi..."
                aria-label="Search menu dishes"
                className="pl-9 h-10"
              />
            </div>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Dietary filter">
              {dietaryFilters.map((df) => (
                <button
                  key={df.id}
                  type="button"
                  onClick={() => setDietary(df.id)}
                  aria-pressed={dietary === df.id}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    dietary === df.id
                      ? "bg-[#141416] text-[#F2CB78]"
                      : "border border-[#E5E2DC] bg-white text-[#52525B] hover:border-[#141416]"
                  }`}
                >
                  {df.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-8">
          <TabsList aria-label="Menu categories">
            <TabsTrigger value="all">All Categories ({items.length})</TabsTrigger>
            {categories.map((cat) => (
              <TabsTrigger key={cat.slug} value={cat.slug}>
                {cat.name}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value={activeTab}>
            {filteredItems.length === 0 ? (
              <div className="rounded-sm border border-dashed border-[#DCD7CE] bg-[#FAF8F4] py-14 text-center">
                <p className="font-serif text-xl text-[#141416]">
                  No dishes match your current filter.
                </p>
                <p className="mt-1 text-sm text-[#52525B]">
                  Try clearing the dietary tag or searching another Korean or sushi dish.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {filteredItems.map((item, idx) => (
                  <motion.article
                    key={item.slug}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.28, delay: Math.min(idx * 0.025, 0.25) }}
                    className="group flex flex-col justify-between rounded-sm border border-[#E5E2DC] bg-white p-5 sm:p-6 transition-colors hover:border-[#D4AF6A]"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            lang="ko"
                            className="font-[family-name:var(--font-noto-serif-kr)] text-xs text-[#8E6B23]"
                          >
                            {item.nameKo}
                          </span>
                          {item.isSignature && (
                            <Badge variant="gold" className="gap-1">
                              <Sparkles className="h-3 w-3" aria-hidden="true" />
                              Signature
                            </Badge>
                          )}
                          {item.spiceLevel > 0 && (
                            <span
                              className="inline-flex items-center gap-0.5 text-[11px] font-medium text-[#B83227]"
                              aria-label={`Spice level ${item.spiceLevel} of 3`}
                            >
                              {Array.from({ length: item.spiceLevel }).map((_, s) => (
                                <Flame key={s} className="h-3 w-3 fill-[#B83227]" aria-hidden="true" />
                              ))}
                            </span>
                          )}
                        </div>

                        <h3 className="mt-1 font-serif text-xl font-semibold text-[#141416]">
                          {item.name}
                        </h3>

                        <p className="mt-2 text-sm leading-relaxed text-[#52525B]">
                          {item.description}
                        </p>
                      </div>

                      <div className="shrink-0 text-right">
                        <span className="font-serif text-xl font-semibold text-[#141416] tabular-nums">
                          {item.priceRon.toFixed(0)} lei
                        </span>
                        {item.weightGrams && (
                          <p className="mt-0.5 text-[11px] text-[#71717A] tabular-nums">
                            {item.weightGrams} g
                          </p>
                        )}
                      </div>
                    </div>

                    {item.dietaryTags.length > 0 && (
                      <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-[#F4F1EA] pt-3">
                        <span className="text-[11px] font-medium uppercase tracking-wider text-[#8E6B23] mr-1">
                          {item.categoryName}
                        </span>
                        {item.dietaryTags.map((tag) => (
                          <Badge key={tag} variant="outline">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </motion.article>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </section>
  );
}
