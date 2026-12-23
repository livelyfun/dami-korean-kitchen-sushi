"use client";

import * as React from "react";
import { Check, Copy } from "lucide-react";

interface PressFactSheetClientProps {
  siteUrl: string;
  address: string;
  phone: string;
  hoursWeekday: string;
  hoursSunday: string;
  rating: number;
  reviewCount: number;
}

export function PressFactSheetClient({
  siteUrl,
  address,
  phone,
  hoursWeekday,
  hoursSunday,
  rating,
  reviewCount,
}: PressFactSheetClientProps) {
  const [copiedId, setCopiedId] = React.useState<string | null>(null);

  const htmlCitation = `<a href="${siteUrl}/korean-dining-guide" rel="noopener">Dami Korean Kitchen &amp; Sushi — Dorobanți, Bucharest</a>`;
  const factSheetText = [
    "Name: Dami | Korean Kitchen & Sushi (다미 한식 & 스시)",
    `Address: ${address}, Dorobanți / Piața Victoriei, 010627 Bucharest, Romania`,
    "Coordinates: 44.451934, 26.0982053",
    "Transit: Piața Victoriei Metro (M1/M2) — 6 min walk (480 m)",
    `Phone: ${phone}`,
    `Hours: ${hoursWeekday} | ${hoursSunday}`,
    "Weekday Lunch Specials: Mon–Fri 12:00–16:00 (54–59 RON)",
    `Google Maps Rating: ${rating.toFixed(1)}/5.0 (${reviewCount}+ reviews)`,
    "Cuisine: Authentic Korean B.B.Q, Fermented Seoul Stews & Artisan Sushi Bar",
    `Guide & Reservations: ${siteUrl}/korean-dining-guide`,
  ].join("\n");

  const copy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <div className="rounded-sm border border-[#E8C476]/22 bg-[#101016] p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-serif text-2xl font-semibold text-[#F5F1E8]">
            Verified Press Fact Sheet
          </h3>
          <button
            type="button"
            onClick={() => copy("facts", factSheetText)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E8C476]/45 bg-[#E8C476]/10 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#F5D993] hover:bg-[#E8C476] hover:text-[#070709] transition-colors cursor-pointer"
          >
            {copiedId === "facts" ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                Copy Facts
              </>
            )}
          </button>
        </div>
        <pre className="overflow-x-auto rounded-sm border border-white/10 bg-[#070709] p-4 font-mono text-[11px] leading-relaxed text-[#D4D4D8] whitespace-pre-wrap">
          {factSheetText}
        </pre>
      </div>

      <div className="rounded-sm border border-[#E8C476]/22 bg-[#101016] p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-serif text-2xl font-semibold text-[#F5F1E8]">
            Cite This Guide
          </h3>
          <button
            type="button"
            onClick={() => copy("html", htmlCitation)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E8C476]/45 bg-[#E8C476]/10 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#F5D993] hover:bg-[#E8C476] hover:text-[#070709] transition-colors cursor-pointer"
          >
            {copiedId === "html" ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                Copy HTML
              </>
            )}
          </button>
        </div>
        <p className="text-xs leading-relaxed text-[#A1A1AA]">
          Bucharest food blogs, expat guides, hotel concierges, and journalists are
          welcome to reference our Hangul glossary, fermentation notes, and allergen
          matrix with attribution:
        </p>
        <pre className="overflow-x-auto rounded-sm border border-white/10 bg-[#070709] p-4 font-mono text-[11px] leading-relaxed text-[#F5D993] whitespace-pre-wrap">
          {htmlCitation}
        </pre>
        <p className="text-[11px] text-[#8E8E93]">
          High-resolution photography and press requests:{" "}
          <a
            href="mailto:reservations@dami-bucharest.ro"
            className="text-[#E8C476] hover:underline"
          >
            reservations@dami-bucharest.ro
          </a>
        </p>
      </div>
    </div>
  );
}
