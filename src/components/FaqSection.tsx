"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { CinemaReveal } from "@/components/motion/CinemaReveal";
import type { FaqItem } from "@/lib/types";

interface FaqSectionProps {
  faqs: FaqItem[];
}

const FAQ_PAGE_SIZE = 6;

function formatCategoryLabel(cat: string): string {
  return cat
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (m) => m.toUpperCase());
}

export function FaqSection({ faqs }: FaqSectionProps) {
  const [category, setCategory] = React.useState("all");
  const [query, setQuery] = React.useState("");
  const [page, setPage] = React.useState(1);

  const categories = React.useMemo(() => {
    const set = new Set<string>();
    for (const f of faqs) {
      if (f.category) set.add(f.category);
    }
    return [...set];
  }, [faqs]);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return faqs.filter((item) => {
      if (category !== "all" && item.category !== category) return false;
      if (q) {
        const hay = `${item.question} ${item.answer} ${item.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [faqs, category, query]);

  const totalItems = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / FAQ_PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * FAQ_PAGE_SIZE;
  const pagedFaqs = filtered.slice(startIdx, startIdx + FAQ_PAGE_SIZE);
  const showStart = totalItems === 0 ? 0 : startIdx + 1;
  const showEnd = Math.min(startIdx + FAQ_PAGE_SIZE, totalItems);

  const showControls = faqs.length > 4 || categories.length > 1;

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="cinema-defer border-t border-[#E8C476]/14 bg-[#070709] py-20 sm:py-24"
    >
      <CinemaReveal className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#E8C476]">
            Essential Information · EN &amp; RO
          </p>
          <h2
            id="faq-heading"
            className="mt-2 font-serif text-3xl sm:text-5xl font-semibold tracking-tight text-[#F5F1E8]"
          >
            Frequently Asked Questions
          </h2>
          <p className="mt-3 text-sm text-[#A1A1AA]">
            Direct answers about reservations, dietary preferences, weekday lunch
            specials, and finding us in Dorobanți / Piața Victoriei.
          </p>
        </div>

        {showControls && (
          <div className="mt-8 space-y-4">
            <div className="relative mx-auto max-w-md">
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
                placeholder="Search parking, vegan, hours, lunch..."
                aria-label="Search frequently asked questions"
                className="h-10 w-full rounded-full border border-white/15 bg-[#101016] pl-10 pr-9 text-sm text-[#F5F1E8] placeholder:text-[#71717A] focus:border-[#E8C476] focus:outline-none focus:ring-2 focus:ring-[#E8C476]/25"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setPage(1);
                  }}
                  aria-label="Clear FAQ search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A1A1AA] hover:text-[#F5F1E8] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            {categories.length > 1 && (
              <div
                className="flex flex-wrap justify-center gap-2"
                role="group"
                aria-label="Filter FAQs by topic"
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
                  All ({faqs.length})
                </button>
                {categories.map((cat) => (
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
                    {formatCategoryLabel(cat)}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {pagedFaqs.length === 0 ? (
          <div className="mt-10 rounded-sm border border-dashed border-white/18 bg-[#101016] px-6 py-10 text-center space-y-3">
            <p className="text-sm text-[#A1A1AA]">
              No questions match your search filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setCategory("all");
                setQuery("");
                setPage(1);
              }}
              className="text-xs font-semibold text-[#F5D993] underline underline-offset-4 cursor-pointer"
            >
              Reset FAQ filters
            </button>
          </div>
        ) : (
          <Accordion
            type="single"
            defaultValue={pagedFaqs[0] ? `faq-${pagedFaqs[0].id}` : undefined}
            className="mt-8 border-white/12 divide-white/10"
          >
            {pagedFaqs.map((item) => (
              <AccordionItem key={item.id} value={`faq-${item.id}`}>
                <AccordionTrigger className="text-[#F5F1E8] hover:text-[#F5D993]">
                  {item.question}
                </AccordionTrigger>
                <AccordionContent className="text-[#A1A1AA]">
                  {item.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        )}

        {totalItems > FAQ_PAGE_SIZE && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5 text-xs text-[#A1A1AA]">
            <span>
              Showing{" "}
              <strong className="text-[#F5F1E8]">
                {showStart}–{showEnd}
              </strong>{" "}
              of <strong className="text-[#F5F1E8]">{totalItems}</strong> questions
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-[#101016] px-3 py-1.5 font-semibold text-[#F5F1E8] hover:border-[#E8C476] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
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
                  className={`flex h-7 w-7 items-center justify-center rounded-full border text-xs font-semibold tabular-nums cursor-pointer ${
                    safePage === num
                      ? "border-[#E8C476] bg-[#E8C476] text-[#070709]"
                      : "border-white/15 bg-[#101016] text-[#D4D4D8] hover:border-[#E8C476]/50"
                  }`}
                >
                  {num}
                </button>
              ))}
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-[#101016] px-3 py-1.5 font-semibold text-[#F5F1E8] hover:border-[#E8C476] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </CinemaReveal>
    </section>
  );
}
