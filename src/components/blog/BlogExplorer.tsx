"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Clock,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { SmartImage } from "@/components/media/SmartImage";
import { Cinematic3DCard } from "@/components/three/Cinematic3DCard";
import type { BlogCategory, BlogPost } from "@/lib/blog-data";
import { BLOG_CATEGORIES } from "@/lib/blog-data";

interface BlogExplorerProps {
  posts: BlogPost[];
}

export function BlogExplorer({ posts }: BlogExplorerProps) {
  const [category, setCategory] = React.useState<BlogCategory | "all">("all");
  const [language, setLanguage] = React.useState<"all" | "EN & RO" | "EN">("all");
  const [selectedTag, setSelectedTag] = React.useState<string>("all");
  const [query, setQuery] = React.useState("");
  const [sortBy, setSortBy] = React.useState<"newest" | "quickest" | "longest">(
    "newest"
  );
  const [pageSize, setPageSize] = React.useState(4);
  const [page, setPage] = React.useState(1);

  const popularTags = React.useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of posts) {
      for (const tag of p.tags) {
        counts.set(tag, (counts.get(tag) ?? 0) + 1);
      }
    }
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 8)
      .map(([tag]) => tag);
  }, [posts]);

  const categoryCounts = React.useMemo(() => {
    const map = new Map<string, number>();
    for (const p of posts) {
      map.set(p.category, (map.get(p.category) ?? 0) + 1);
    }
    return map;
  }, [posts]);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = posts.filter((p) => {
      if (category !== "all" && p.category !== category) return false;
      if (language !== "all" && p.language !== language) return false;
      if (selectedTag !== "all" && !p.tags.includes(selectedTag)) return false;
      if (q) {
        const hay = `${p.title} ${p.eyebrowKo} ${p.excerpt} ${p.primaryKeyword} ${p.category} ${p.tags.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === "quickest") {
      return [...list].sort(
        (a, b) =>
          a.readingTimeMinutes - b.readingTimeMinutes ||
          b.publishedAt.localeCompare(a.publishedAt)
      );
    }
    if (sortBy === "longest") {
      return [...list].sort(
        (a, b) =>
          b.readingTimeMinutes - a.readingTimeMinutes ||
          b.publishedAt.localeCompare(a.publishedAt)
      );
    }
    return [...list].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  }, [posts, category, language, selectedTag, query, sortBy]);

  const hasFilters =
    category !== "all" ||
    language !== "all" ||
    selectedTag !== "all" ||
    query.trim().length > 0 ||
    sortBy !== "newest";

  const featuredLead = !hasFilters && page === 1 ? filtered.find((p) => p.featured) : undefined;
  const gridSource = featuredLead
    ? filtered.filter((p) => p.slug !== featuredLead.slug)
    : filtered;

  const totalItems = gridSource.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const pagedPosts = gridSource.slice(startIdx, startIdx + pageSize);
  const showStart = totalItems === 0 ? 0 : startIdx + 1;
  const showEnd = Math.min(startIdx + pageSize, totalItems);

  const resetAll = () => {
    setCategory("all");
    setLanguage("all");
    setSelectedTag("all");
    setQuery("");
    setSortBy("newest");
    setPage(1);
  };

  return (
    <div className="space-y-10">
      {/* Filter Toolbar */}
      <div className="rounded-sm border border-[#E8C476]/20 bg-[#101016] p-5 sm:p-6 space-y-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Search Input */}
          <div className="relative w-full lg:max-w-md">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A1A1AA]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search kimchi, Korean BBQ, sushi, soju, Dorobanți..."
              aria-label="Search blog articles"
              className="h-11 w-full rounded-full border border-white/15 bg-[#09090D] pl-10 pr-10 text-sm text-[#F5F1E8] placeholder:text-[#71717A] focus:border-[#E8C476] focus:outline-none focus:ring-2 focus:ring-[#E8C476]/25"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setPage(1);
                }}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#A1A1AA] hover:text-[#F5F1E8] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Sort & Per-Page Controls */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 text-xs text-[#A1A1AA]">
              <label htmlFor="blog-lang">Language:</label>
              <select
                id="blog-lang"
                value={language}
                onChange={(e) => {
                  setLanguage(e.target.value as "all" | "EN & RO" | "EN");
                  setPage(1);
                }}
                className="h-9 rounded-full border border-white/15 bg-[#09090D] px-3 text-xs font-medium text-[#F5F1E8] focus:border-[#E8C476] focus:outline-none cursor-pointer"
              >
                <option value="all">All</option>
                <option value="EN & RO">EN &amp; RO</option>
                <option value="EN">EN</option>
              </select>
            </div>

            <div className="flex items-center gap-2 text-xs text-[#A1A1AA]">
              <label htmlFor="blog-sort">Sort:</label>
              <select
                id="blog-sort"
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value as "newest" | "quickest" | "longest");
                  setPage(1);
                }}
                className="h-9 rounded-full border border-white/15 bg-[#09090D] px-3 text-xs font-medium text-[#F5F1E8] focus:border-[#E8C476] focus:outline-none cursor-pointer"
              >
                <option value="newest">Newest First</option>
                <option value="quickest">Quickest Read</option>
                <option value="longest">In-Depth First</option>
              </select>
            </div>

            <div className="flex items-center gap-2 text-xs text-[#A1A1AA]">
              <label htmlFor="blog-per-page">Per page:</label>
              <select
                id="blog-per-page"
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setPage(1);
                }}
                className="h-9 rounded-full border border-white/15 bg-[#09090D] px-3 text-xs font-medium text-[#F5F1E8] focus:border-[#E8C476] focus:outline-none cursor-pointer"
              >
                <option value={4}>4</option>
                <option value={6}>6</option>
              </select>
            </div>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div
          className="flex flex-wrap items-center gap-2"
          role="group"
          aria-label="Filter articles by category"
        >
          <button
            type="button"
            onClick={() => {
              setCategory("all");
              setPage(1);
            }}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              category === "all"
                ? "border-[#E8C476] bg-[#E8C476] text-[#070709]"
                : "border-white/15 bg-white/[0.03] text-[#D4D4D8] hover:border-[#E8C476]/50 hover:text-[#F5D993]"
            }`}
          >
            All Articles ({posts.length})
          </button>
          {BLOG_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setCategory(cat);
                setPage(1);
              }}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                category === cat
                  ? "border-[#E8C476] bg-[#E8C476] text-[#070709]"
                  : "border-white/15 bg-white/[0.03] text-[#D4D4D8] hover:border-[#E8C476]/50 hover:text-[#F5D993]"
              }`}
            >
              {cat} ({categoryCounts.get(cat) ?? 0})
            </button>
          ))}
        </div>

        {/* Popular Topic Tags */}
        <div className="flex flex-wrap items-center gap-2 border-t border-white/8 pt-4">
          <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#A1A1AA] mr-1">
            Topics:
          </span>
          {popularTags.map((tag) => {
            const active = selectedTag === tag;
            return (
              <button
                key={tag}
                type="button"
                onClick={() => {
                  setSelectedTag(active ? "all" : tag);
                  setPage(1);
                }}
                className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-[#E8C476]/22 text-[#F5D993] border border-[#E8C476]/55"
                    : "bg-white/[0.04] text-[#A1A1AA] border border-white/10 hover:text-[#F5F1E8]"
                }`}
              >
                #{tag}
              </button>
            );
          })}
          {hasFilters && (
            <button
              type="button"
              onClick={resetAll}
              className="ml-auto text-xs font-semibold text-[#E8C476] hover:text-[#F5D993] underline underline-offset-4 cursor-pointer"
            >
              Reset all filters
            </button>
          )}
        </div>
      </div>

      {/* Featured Lead Story (Page 1, unfiltered) */}
      {featuredLead && (
        <Cinematic3DCard
          maxTilt={4}
          className="group overflow-hidden rounded-sm border border-[#E8C476]/30 bg-[#101016] hover:border-[#E8C476]/60"
        >
          <Link
            href={`/blog/${featuredLead.slug}`}
            className="relative z-10 grid grid-cols-1 lg:grid-cols-12"
          >
            <div className="relative aspect-[16/10] lg:aspect-auto lg:min-h-[340px] lg:col-span-6 overflow-hidden bg-[#09090D]">
              <SmartImage
                src={featuredLead.coverImage}
                alt={featuredLead.coverAlt}
                fill
                priority
                quality={75}
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105 brightness-[0.92]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#070709]/70 via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-[#101016]/50"
              />
              <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-[#E8C476]/45 bg-[#070709]/85 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#F5D993] backdrop-blur-md">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                Featured Guide
              </span>
            </div>

            <div className="lg:col-span-6 flex flex-col justify-between p-6 sm:p-8 lg:p-10">
              <div>
                <div className="flex flex-wrap items-center gap-2.5 text-[11px] text-[#E8C476]">
                  <span className="font-semibold uppercase tracking-[0.18em]">
                    {featuredLead.category}
                  </span>
                  <span className="text-white/25">•</span>
                  <span className="rounded-full border border-white/15 px-2.5 py-0.5 text-[#D4D4D8]">
                    {featuredLead.language}
                  </span>
                  <span className="text-white/25">•</span>
                  <span className="inline-flex items-center gap-1 text-[#A1A1AA]">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    {featuredLead.readingTimeMinutes} min read
                  </span>
                </div>

                <p
                  lang="ko"
                  className="mt-4 font-[family-name:var(--font-noto-serif-kr)] text-xs tracking-[0.2em] text-[#E8C476]/85"
                >
                  {featuredLead.eyebrowKo}
                </p>

                <h2 className="mt-2 font-serif text-2xl sm:text-4xl font-semibold leading-tight text-[#F5F1E8] group-hover:text-[#F5D993] transition-colors">
                  {featuredLead.title}
                </h2>

                <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#A1A1AA]">
                  {featuredLead.excerpt}
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-5 text-xs">
                <span className="text-[#8E8E93] tabular-nums">
                  Published {featuredLead.publishedAt}
                </span>
                <span className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-[0.14em] text-[#F5D993]">
                  Read Article
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </span>
              </div>
            </div>
          </Link>
        </Cinematic3DCard>
      )}

      {/* Results Grid */}
      {pagedPosts.length === 0 ? (
        <div className="rounded-sm border border-dashed border-white/18 bg-[#101016] px-6 py-14 text-center space-y-4">
          <p className="font-serif text-2xl text-[#F5F1E8]">
            No articles match your current filters.
          </p>
          <p className="text-sm text-[#A1A1AA]">
            Try clearing the search query or selecting a different category or topic tag.
          </p>
          <button
            type="button"
            onClick={resetAll}
            className="inline-flex h-10 items-center justify-center rounded-full bg-gradient-to-r from-[#E8C476] to-[#D4A752] px-6 text-xs font-bold uppercase tracking-[0.14em] text-[#070709] cursor-pointer"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {pagedPosts.map((post) => (
            <Cinematic3DCard
              key={post.slug}
              maxTilt={5}
              className="group flex h-full flex-col overflow-hidden rounded-sm border border-white/12 bg-[#101016] hover:border-[#E8C476]/50"
            >
              <Link
                href={`/blog/${post.slug}`}
                className="relative z-10 flex h-full flex-col"
              >
                <div className="relative aspect-[16/9] overflow-hidden bg-[#09090D]">
                  <SmartImage
                    src={post.coverImage}
                    alt={post.coverAlt}
                    fill
                    quality={75}
                    loading="lazy"
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105 brightness-[0.9]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#070709]/80 via-transparent to-transparent"
                  />
                  <span className="absolute left-4 bottom-3 rounded-full border border-[#E8C476]/35 bg-[#070709]/80 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#F5D993] backdrop-blur-md">
                    {post.category}
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#A1A1AA]">
                      <span
                        lang="ko"
                        className="font-[family-name:var(--font-noto-serif-kr)] text-[#E8C476]"
                      >
                        {post.eyebrowKo}
                      </span>
                      <span className="text-white/20">•</span>
                      <span>{post.language}</span>
                      <span className="text-white/20">•</span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        {post.readingTimeMinutes} min
                      </span>
                    </div>

                    <h3 className="mt-3 font-serif text-2xl font-semibold leading-snug text-[#F5F1E8] group-hover:text-[#F5D993] transition-colors">
                      {post.title}
                    </h3>

                    <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-[#A1A1AA]">
                      {post.excerpt}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-white/8 pt-4 text-xs">
                    <span className="text-[#8E8E93] tabular-nums">
                      {post.publishedAt}
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold uppercase tracking-[0.12em] text-[#F5D993]">
                      Read
                      <ArrowRight
                        className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </div>
              </Link>
            </Cinematic3DCard>
          ))}
        </div>
      )}

      {/* Pagination Bar */}
      {totalItems > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-[#A1A1AA]">
          <span>
            Showing{" "}
            <strong className="text-[#F5F1E8]">
              {showStart}–{showEnd}
            </strong>{" "}
            of <strong className="text-[#F5F1E8]">{totalItems}</strong> articles
            {featuredLead ? " (+ 1 featured above)" : ""}
          </span>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-[#101016] px-3.5 py-1.5 font-semibold text-[#F5F1E8] hover:border-[#E8C476] hover:text-[#F5D993] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Prev
            </button>

            {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((num) => (
              <button
                key={num}
                type="button"
                aria-current={safePage === num ? "page" : undefined}
                onClick={() => setPage(num)}
                className={`flex h-8 w-8 items-center justify-center rounded-full border text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                  safePage === num
                    ? "border-[#E8C476] bg-[#E8C476] text-[#070709]"
                    : "border-white/15 bg-[#101016] text-[#D4D4D8] hover:border-[#E8C476]/60"
                }`}
              >
                {num}
              </button>
            ))}

            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-[#101016] px-3.5 py-1.5 font-semibold text-[#F5F1E8] hover:border-[#E8C476] hover:text-[#F5D993] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
