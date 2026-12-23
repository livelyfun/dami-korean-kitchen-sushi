"use client";

import * as React from "react";
import { m, useReducedMotion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Flame,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Cinematic3DCard } from "@/components/three/Cinematic3DCard";
import { DishQuickViewDialog } from "@/components/interactive/DishQuickViewDialog";
import { SmartImage } from "@/components/media/SmartImage";
import type { MenuCategory, MenuItem } from "@/lib/types";

interface MenuShowcaseProps {
  categories: MenuCategory[];
  items: MenuItem[];
  initialCategory?: string;
  initialQuery?: string;
  initialDietary?: string;
}

const dietaryFilters = [
  { id: "all", label: "All Dishes" },
  { id: "Vegetarian", label: "Vegetarian" },
  { id: "Vegan", label: "Vegan" },
  { id: "Gluten-Free", label: "Gluten-Free" },
];

const spiceFilters = [
  { id: "all", label: "All Spice" },
  { id: "mild", label: "Mild (0–1)" },
  { id: "medium", label: "Medium (2)" },
  { id: "hot", label: "Hot (2–3)" },
];

export function MenuShowcase({
  categories,
  items,
  initialCategory = "all",
  initialQuery = "",
  initialDietary = "all",
}: MenuShowcaseProps) {
  const prefersReducedMotion = useReducedMotion();
  const validInitial =
    initialCategory === "all" ||
    categories.some((c) => c.slug === initialCategory)
      ? initialCategory
      : "all";

  const [activeTab, setActiveTab] = React.useState(validInitial);
  const [dietary, setDietary] = React.useState(initialDietary || "all");
  const [spice, setSpice] = React.useState("all");
  const [sortBy, setSortBy] = React.useState("featured");
  const [query, setQuery] = React.useState(initialQuery);
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(8);
  const [selectedDish, setSelectedDish] = React.useState<MenuItem | null>(null);

  const handleCategoryChange = (val: string) => {
    setActiveTab(val);
    setPage(1);
  };
  const handleDietaryChange = (val: string) => {
    setDietary(val);
    setPage(1);
  };
  const handleSpiceChange = (val: string) => {
    setSpice(val);
    setPage(1);
  };
  const handleSortChange = (val: string) => {
    setSortBy(val);
    setPage(1);
  };
  const handleQueryChange = (val: string) => {
    setQuery(val);
    setPage(1);
  };
  const handlePageSizeChange = (val: number) => {
    setPageSize(val);
    setPage(1);
  };

  const resetAllFilters = () => {
    setActiveTab("all");
    setDietary("all");
    setSpice("all");
    setSortBy("featured");
    setQuery("");
    setPage(1);
  };

  const filteredItems = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = items.filter((item) => {
      if (activeTab !== "all" && item.categorySlug !== activeTab) return false;
      if (
        dietary !== "all" &&
        !item.dietaryTags.some((t) =>
          t.toLowerCase().includes(dietary.toLowerCase())
        )
      ) {
        return false;
      }
      if (spice === "mild" && item.spiceLevel > 1) return false;
      if (spice === "medium" && item.spiceLevel !== 2) return false;
      if (spice === "hot" && item.spiceLevel < 2) return false;
      if (q) {
        const hay =
          `${item.name} ${item.nameKo} ${item.description} ${item.categoryName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === "price-asc") {
      return [...list].sort(
        (a, b) => a.priceRon - b.priceRon || a.sortOrder - b.sortOrder
      );
    }
    if (sortBy === "price-desc") {
      return [...list].sort(
        (a, b) => b.priceRon - a.priceRon || a.sortOrder - b.sortOrder
      );
    }
    return list;
  }, [items, activeTab, dietary, spice, sortBy, query]);

  const totalItems = filteredItems.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const pagedItems = filteredItems.slice(startIdx, startIdx + pageSize);
  const showStart = totalItems === 0 ? 0 : startIdx + 1;
  const showEnd = Math.min(startIdx + pageSize, totalItems);

  const hasActiveFilter =
    activeTab !== "all" ||
    dietary !== "all" ||
    spice !== "all" ||
    sortBy !== "featured" ||
    query.trim().length > 0;

  return (
    <section
      id="menu"
      aria-labelledby="menu-showcase-heading"
      className="cinema-defer border-t border-[#E8C476]/14 bg-[#09090D] py-20 sm:py-24 text-[#F5F1E8]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p
              lang="ko"
              className="font-[family-name:var(--font-noto-serif-kr)] text-xs tracking-[0.26em] text-[#E8C476]"
            >
              다미 차림표 · MENU
            </p>
            <h2
              id="menu-showcase-heading"
              className="mt-2 font-serif text-3xl sm:text-5xl font-semibold tracking-tight text-[#F5F1E8]"
            >
              Crafted Daily from Scratch
            </h2>
          </div>

          {/* Search, Sort & Page Size */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative w-full sm:w-64">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A1A1AA]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => handleQueryChange(e.target.value)}
                placeholder="Search bulgogi, sushi, kimchi..."
                aria-label="Search menu dishes"
                className="flex h-10 w-full rounded-full border border-white/15 bg-[#121218] pl-9 pr-4 text-sm text-[#F5F1E8] placeholder:text-[#71717A] transition-colors focus-visible:outline-none focus-visible:border-[#E8C476] focus-visible:ring-2 focus-visible:ring-[#E8C476]/25"
              />
            </div>

            <select
              aria-label="Sort dishes"
              value={sortBy}
              onChange={(e) => handleSortChange(e.target.value)}
              className="h-10 rounded-full border border-white/15 bg-[#121218] px-4 text-xs text-[#F5F1E8] focus-visible:outline-none focus-visible:border-[#E8C476]"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>

            <select
              aria-label="Dishes per page"
              value={String(pageSize)}
              onChange={(e) => handlePageSizeChange(Number(e.target.value))}
              className="h-10 rounded-full border border-white/15 bg-[#121218] px-4 text-xs text-[#F5F1E8] focus-visible:outline-none focus-visible:border-[#E8C476]"
            >
              <option value="8">8 / page</option>
              <option value="12">12 / page</option>
              <option value="24">24 / page</option>
            </select>
          </div>
        </div>

        {/* Dietary & Spice Filter Pills */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-y border-white/10 py-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#A1A1AA] mr-1">
              Dietary:
            </span>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Dietary filter">
              {dietaryFilters.map((df) => (
                <button
                  key={df.id}
                  type="button"
                  onClick={() => handleDietaryChange(df.id)}
                  aria-pressed={dietary === df.id}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    dietary === df.id
                      ? "bg-[#E8C476] text-[#070709] font-semibold"
                      : "border border-white/12 bg-[#121218] text-[#D4D4D8] hover:border-[#E8C476]/55"
                  }`}
                >
                  {df.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#A1A1AA] mr-1">
              Spice:
            </span>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Spice level filter">
              {spiceFilters.map((sf) => (
                <button
                  key={sf.id}
                  type="button"
                  onClick={() => handleSpiceChange(sf.id)}
                  aria-pressed={spice === sf.id}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    spice === sf.id
                      ? "bg-[#C83E2B] text-white font-semibold"
                      : "border border-white/12 bg-[#121218] text-[#D4D4D8] hover:border-[#C83E2B]/65"
                  }`}
                >
                  {sf.label}
                </button>
              ))}
            </div>
            {hasActiveFilter && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="ml-2 inline-flex items-center gap-1 text-xs font-semibold text-[#E8C476] hover:text-[#F5D993] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                Reset
              </button>
            )}
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={handleCategoryChange} className="mt-6">
          <TabsList
            aria-label="Menu categories"
            className="bg-[#111117] border-white/10"
          >
            <TabsTrigger value="all">All Categories ({items.length})</TabsTrigger>
            {categories.map((cat) => (
              <TabsTrigger key={cat.slug} value={cat.slug}>
                {cat.name}
              </TabsTrigger>
            ))}
          </TabsList>

          {/* Count Summary */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[#A1A1AA]">
            <p data-testid="menu-pagination-summary">
              Showing{" "}
              <strong className="text-[#F5F1E8]">
                {showStart}–{showEnd}
              </strong>{" "}
              of <strong className="text-[#F5F1E8]">{totalItems}</strong> dishes
            </p>
            <p className="tabular-nums">
              Page {safePage} of {totalPages} · Click any dish to inspect
            </p>
          </div>

          <TabsContent value={activeTab}>
            {pagedItems.length === 0 ? (
              <div className="rounded-sm border border-dashed border-[#E8C476]/30 bg-[#111117] py-14 text-center">
                <p className="font-serif text-2xl text-[#F5F1E8]">
                  No dishes match your current filter.
                </p>
                <p className="mt-1 text-sm text-[#A1A1AA]">
                  Try clearing the dietary or spice filter or searching another Korean or
                  sushi dish.
                </p>
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="mt-4 inline-flex items-center rounded-full bg-[#E8C476] px-5 py-2 text-xs font-bold uppercase tracking-wider text-[#070709] hover:bg-[#F5D993] cursor-pointer"
                >
                  Show All Dishes
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {pagedItems.map((item, idx) => (
                  <m.div
                    key={item.slug}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: prefersReducedMotion ? 0 : 0.28,
                      delay: prefersReducedMotion ? 0 : Math.min(idx * 0.025, 0.2),
                    }}
                  >
                    <Cinematic3DCard
                      maxTilt={3.5}
                      className="group h-full rounded-sm border border-white/10 bg-[#111117] hover:border-[#E8C476]/50"
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedDish(item)}
                        className="relative z-10 flex h-full w-full flex-col justify-between p-5 sm:p-6 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8C476]"
                      >
                        <div className="flex items-start justify-between gap-4">
                          {item.imageUrl && (
                            <div className="relative hidden sm:block h-20 w-20 shrink-0 overflow-hidden rounded-sm border border-[#E8C476]/25 bg-[#191922]">
                              <SmartImage
                                src={item.imageUrl}
                                alt={item.imageAlt || item.name}
                                fill
                                quality={75}
                                sizes="80px"
                                loading="lazy"
                                className="object-cover transition-transform duration-500 group-hover:scale-110"
                              />
                            </div>
                          )}

                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                lang="ko"
                                className="font-[family-name:var(--font-noto-serif-kr)] text-xs text-[#E8C476]"
                              >
                                {item.nameKo}
                              </span>
                              {item.isSignature && (
                                <span className="inline-flex items-center gap-1 rounded-full border border-[#E8C476]/40 bg-[#E8C476]/12 px-2 py-0.5 text-[10px] font-medium text-[#F5D993]">
                                  <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                                  Signature
                                </span>
                              )}
                              {item.spiceLevel > 0 && (
                                <span
                                  className="inline-flex items-center gap-0.5 text-[11px] font-medium text-[#F8988A]"
                                  aria-label={`Spice level ${item.spiceLevel} of 3`}
                                >
                                  {Array.from({ length: item.spiceLevel }).map((_, s) => (
                                    <Flame
                                      key={s}
                                      className="h-3 w-3 fill-[#C83E2B] text-[#E85D4A]"
                                      aria-hidden="true"
                                    />
                                  ))}
                                </span>
                              )}
                            </div>

                            <h3 className="mt-1 font-serif text-xl font-semibold text-[#F5F1E8] group-hover:text-[#F5D993] transition-colors">
                              {item.name}
                            </h3>

                            <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">
                              {item.description}
                            </p>
                          </div>

                          <div className="shrink-0 text-right">
                            <span className="font-serif text-2xl font-semibold text-[#F5D993] tabular-nums">
                              {item.priceRon.toFixed(0)} lei
                            </span>
                            {item.weightGrams && (
                              <p className="mt-0.5 text-[11px] text-[#8E8E93] tabular-nums">
                                {item.weightGrams} g
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/8 pt-3">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#E8C476] mr-1">
                              {item.categoryName}
                            </span>
                            {item.dietaryTags.map((tag) => (
                              <span
                                key={tag}
                                className="rounded-full border border-white/12 bg-white/[0.03] px-2 py-0.5 text-[10px] text-[#D4D4D8]"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#A1A1AA] group-hover:text-[#F5D993] transition-colors">
                            <Eye className="h-3 w-3" aria-hidden="true" />
                            Inspect
                          </span>
                        </div>
                      </button>
                    </Cinematic3DCard>
                  </m.div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <nav
            aria-label="Menu pagination"
            className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6"
          >
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#121218] px-4 py-2 text-xs font-semibold text-[#F5F1E8] hover:border-[#E8C476] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              Previous
            </button>

            <div className="flex flex-wrap items-center gap-1.5">
              {Array.from({ length: totalPages }).map((_, idx) => {
                const pageNum = idx + 1;
                const active = pageNum === safePage;
                return (
                  <button
                    key={pageNum}
                    type="button"
                    onClick={() => setPage(pageNum)}
                    aria-current={active ? "page" : undefined}
                    className={`h-9 min-w-[2.25rem] rounded-full px-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? "bg-[#E8C476] text-[#070709]"
                        : "border border-white/12 bg-[#121218] text-[#A1A1AA] hover:border-[#E8C476] hover:text-[#F5F1E8]"
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#121218] px-4 py-2 text-xs font-semibold text-[#F5F1E8] hover:border-[#E8C476] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              Next
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </nav>
        )}
      </div>

      <DishQuickViewDialog
        dish={selectedDish}
        onClose={() => setSelectedDish(null)}
      />
    </section>
  );
}
