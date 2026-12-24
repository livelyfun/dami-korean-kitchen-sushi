import { MapPin, Phone, ExternalLink, Sparkles } from "lucide-react";
import Link from "next/link";
import { SocialLinks } from "@/components/SocialLinks";
import type { SiteSettings } from "@/lib/types";

interface FooterProps {
  settings: SiteSettings;
}

export function Footer({ settings }: FooterProps) {
  return (
    <footer className="cinema-defer relative border-t border-[#E8C476]/20 bg-[#050507] text-[#F5F1E8]">
      <div
        aria-hidden="true"
        className="cinema-hairline h-px w-full"
      />
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
          {/* Lightweight Crisp Vector Hanok Crest (replaces 1.3 MB PNG) */}
          <div className="md:col-span-4 space-y-5">
            <Link
              href="/"
              className="group inline-flex items-center gap-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E8C476]"
              aria-label="Dami Korean Kitchen & Sushi Home"
            >
              <span className="flex h-16 w-20 items-center justify-center rounded-sm border border-[#E8C476]/45 bg-[#0D0D12] p-2.5 shadow-[0_0_32px_rgba(232,196,118,0.12)] transition-transform duration-300 group-hover:scale-105">
                <svg
                  viewBox="0 0 64 42"
                  className="h-full w-full"
                  aria-hidden="true"
                  fill="none"
                >
                  <path
                    d="M4 25C13 21 20 14 23 7C29 9 35 9 41 7C44 14 51 21 60 25C49 29 15 29 4 25Z"
                    stroke="#F5F1E8"
                    strokeWidth="2.4"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M15 24.5C25 22.8 39 22.8 49 24.5"
                    stroke="#F5D993"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              <span className="flex flex-col">
                <span className="font-serif text-3xl font-semibold tracking-[0.22em] text-[#F5F1E8] leading-none">
                  DAMI
                </span>
                <span className="mt-1.5 text-[10px] font-medium uppercase tracking-[0.22em] text-[#E8C476]">
                  Korean Kitchen &amp; Sushi
                </span>
                <span
                  lang="ko"
                  className="mt-1 font-[family-name:var(--font-noto-serif-kr)] text-[11px] tracking-[0.18em] text-[#A1A1AA]"
                >
                  다미 한식 &amp; 스시
                </span>
              </span>
            </Link>

            <p className="max-w-sm text-sm leading-relaxed text-[#A1A1AA]">
              Authentic Korean B.B.Q, 72-hour fermented Seoul stews, and freshly
              sliced artisan sushi in the Dorobanți / Piața Victoriei sanctuary of
              Bucharest.
            </p>

            <div className="inline-flex items-center gap-2 rounded-full border border-[#E8C476]/25 bg-[#E8C476]/[0.06] px-3.5 py-1.5 text-[11px] text-[#F5D993]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{settings.rating.toFixed(1)}★ · {settings.reviewCount}+ Google Maps Reviews</span>
            </div>

            <SocialLinks socialLinks={settings.socialLinks} variant="pill" />
          </div>

          {/* Culinary Hubs */}
          <div className="md:col-span-2 space-y-4">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E8C476]">
              Experiences
            </h3>
            <ul className="space-y-2.5 text-sm text-[#D4D4D8]">
              <li>
                <Link href="/menu" className="hover:text-[#F5D993] transition-colors">
                  Full Menu
                </Link>
              </li>
              <li>
                <Link
                  href="/korean-bbq-bucharest"
                  className="hover:text-[#F5D993] transition-colors"
                >
                  Korean B.B.Q
                </Link>
              </li>
              <li>
                <Link
                  href="/sushi-bar-dorobanti"
                  className="hover:text-[#F5D993] transition-colors"
                >
                  Sushi Bar
                </Link>
              </li>
              <li>
                <Link
                  href="/lunch-special"
                  className="hover:text-[#F5D993] transition-colors"
                >
                  Lunch Specials
                </Link>
              </li>
              <li>
                <Link
                  href="/reservations"
                  className="hover:text-[#F5D993] transition-colors"
                >
                  Reservations
                </Link>
              </li>
            </ul>
          </div>

          {/* Discover (Pure Hospitality Links) */}
          <div className="md:col-span-2 space-y-4">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E8C476]">
              Discover
            </h3>
            <ul className="space-y-2.5 text-sm text-[#D4D4D8]">
              <li>
                <Link
                  href="/korean-dining-guide"
                  className="hover:text-[#F5D993] transition-colors"
                >
                  Dining Guide
                </Link>
              </li>
              <li>
                <Link
                  href="/blog"
                  className="hover:text-[#F5D993] transition-colors"
                >
                  Blog &amp; Journal
                </Link>
              </li>
              <li>
                <Link
                  href="/#signatures"
                  className="hover:text-[#F5D993] transition-colors"
                >
                  Signature Dishes
                </Link>
              </li>
              <li>
                <Link
                  href="/#story"
                  className="hover:text-[#F5D993] transition-colors"
                >
                  Our Story
                </Link>
              </li>
              <li>
                <Link
                  href="/#location"
                  className="hover:text-[#F5D993] transition-colors"
                >
                  Location &amp; Metro
                </Link>
              </li>
              <li>
                <Link
                  href="/#faq"
                  className="hover:text-[#F5D993] transition-colors"
                >
                  FAQs
                </Link>
              </li>
            </ul>
          </div>

          {/* Location & Hours */}
          <div className="md:col-span-4 space-y-4">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E8C476]">
              Visit &amp; Contact
            </h3>
            <div className="space-y-3 text-sm text-[#D4D4D8]">
              <p className="flex items-start gap-2.5">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#E8C476]"
                  aria-hidden="true"
                />
                <span>
                  {settings.address}, {settings.neighborhood}, {settings.postalCode}{" "}
                  {settings.city}, {settings.country}
                </span>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone
                  className="h-4 w-4 shrink-0 text-[#E8C476]"
                  aria-hidden="true"
                />
                <a
                  href={settings.phoneHref}
                  className="font-semibold text-[#F5F1E8] hover:text-[#F5D993] tabular-nums"
                >
                  {settings.phone}
                </a>
              </p>
              <div className="pt-1 text-xs text-[#A1A1AA] space-y-1">
                <p>{settings.hoursWeekday}</p>
                <p>{settings.hoursSunday}</p>
                <p className="text-[#E8C476]/90">
                  Piața Victoriei Metro (M1/M2): 6 min walk
                </p>
              </div>
              <a
                href={settings.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 pt-2 text-xs font-semibold text-[#F5D993] hover:underline"
              >
                Directions on Google Maps
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-[#8E8E93] sm:flex-row">
          <p>
            © {new Date().getFullYear()} Dami Korean Kitchen &amp; Sushi. Bucharest,
            Romania.
          </p>
          <nav
            aria-label="Legal and developer links"
            className="flex flex-wrap items-center justify-center gap-4 text-xs text-[#A1A1AA]"
          >
            <Link href="/about" className="hover:text-[#F5D993] transition-colors">
              About
            </Link>
            <Link href="/contact" className="hover:text-[#F5D993] transition-colors">
              Contact
            </Link>
            <Link href="/privacy" className="hover:text-[#F5D993] transition-colors">
              Privacy
            </Link>
            <Link href="/docs" className="hover:text-[#F5D993] transition-colors">
              API &amp; Docs
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
