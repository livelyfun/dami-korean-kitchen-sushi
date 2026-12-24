"use client";

import * as React from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight,
  Clock,
  Compass,
  MapPin,
  Phone,
  X,
} from "lucide-react";
import Link from "next/link";
import { SocialLinks } from "@/components/SocialLinks";
import { cdnAsset } from "@/lib/media";
import { cn } from "@/lib/utils";
import type { SiteSocialLinks } from "@/lib/types";

interface NavbarProps {
  phone: string;
  phoneHref: string;
  socialLinks?: SiteSocialLinks;
}

const primaryLinks = [
  { href: "/menu", label: "Menu", ko: "차림표" },
  { href: "/korean-bbq-bucharest", label: "Korean BBQ", ko: "바비큐" },
  { href: "/sushi-bar-dorobanti", label: "Sushi Bar", ko: "스시 바" },
  { href: "/lunch-special", label: "Lunch", ko: "런치" },
  { href: "/korean-dining-guide", label: "Guide", ko: "가이드" },
];

const curtainLinks = [
  {
    href: "/",
    label: "Home Showcase",
    ko: "다미",
    meta: "Seoul Hearth & Sushi Sanctuary",
    image: cdnAsset("hero-bibimbap.jpg"),
  },
  {
    href: "/menu",
    label: "Full Menu",
    ko: "전체 메뉴",
    meta: "24+ Dishes · Live Dietary & Spice Filter",
    image: cdnAsset("dish-bulgogi.jpg"),
  },
  {
    href: "/korean-bbq-bucharest",
    label: "Korean B.B.Q",
    ko: "코리안 바비큐",
    meta: "Pear-Marinated Bulgogi & Samgyeopsal",
    image: cdnAsset("hero-kbbq.jpg"),
  },
  {
    href: "/sushi-bar-dorobanti",
    label: "Sushi Bar",
    ko: "스시 & 사시미",
    meta: "Salmon Sashimi & Flame-Torched Aburi Oshi",
    image: cdnAsset("hero-sushi.jpg"),
  },
  {
    href: "/lunch-special",
    label: "Lunch Specials",
    ko: "런치 스페셜",
    meta: "Mon – Fri 12:00 – 16:00 · 54–59 lei",
    image: cdnAsset("dish-tteokbokki.jpg"),
  },
  {
    href: "/korean-dining-guide",
    label: "Dining Guide & Press",
    ko: "미식 가이드",
    meta: "Hangul Glossary, Fermentation & Media Kit",
    image: cdnAsset("dish-kimchi-jjigae.jpg"),
  },
  {
    href: "/blog",
    label: "Blog & Journal",
    ko: "다미 저널",
    meta: "Korean Food Culture, Bucharest Guides & Recipes",
    image: cdnAsset("dish-kimchi-jjigae.jpg"),
  },
  {
    href: "/reservations",
    label: "Reserve a Table",
    ko: "테이블 예약",
    meta: "Instant Confirmation · Zero Booking Fee",
    image: cdnAsset("dish-sushi-platter.jpg"),
  },
];

function computeBucharestOpen(): { isOpen: boolean; label: string } | null {
  try {
    const now = new Date();
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/Bucharest",
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).formatToParts(now);

    const weekday = parts.find((p) => p.type === "weekday")?.value || "Mon";
    const hour = Number(parts.find((p) => p.type === "hour")?.value || 0);
    const isSunday = weekday === "Sun";
    const closeHour = isSunday ? 21 : 22;
    const isOpen = hour >= 12 && hour < closeHour;
    return {
      isOpen,
      label: isOpen ? `Open · until ${closeHour}:00` : "Opens 12:00",
    };
  } catch {
    return null;
  }
}

export function Navbar({ phone, phoneHref, socialLinks }: NavbarProps) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = React.useState(false);
  const [curtainOpen, setCurtainOpen] = React.useState(false);
  const [hoveredIdx, setHoveredIdx] = React.useState(0);
  const [status, setStatus] = React.useState<{
    isOpen: boolean;
    label: string;
  } | null>(null);

  React.useEffect(() => {
    const updateStatus = () => setStatus(computeBucharestOpen());
    const raf = window.requestAnimationFrame(updateStatus);
    const interval = window.setInterval(updateStatus, 60_000);
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearInterval(interval);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  React.useEffect(() => {
    if (!curtainOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setCurtainOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [curtainOpen]);

  const activePreview = curtainLinks[hoveredIdx] ?? curtainLinks[0];

  return (
    <>
      <header
        className={cn(
          "dami-floating-nav fixed inset-x-0 top-0 z-50 transition-all duration-300",
          scrolled ? "px-3 pt-2.5 sm:px-6 sm:pt-3" : "px-3 pt-3 sm:px-6 sm:pt-4"
        )}
      >
        <div
          className={cn(
            "mx-auto flex items-center justify-between gap-3 transition-all duration-300",
            scrolled
              ? "h-15 max-w-[76rem] rounded-full border border-[#E8C476]/28 bg-[#0C0C10]/85 px-4 sm:px-6 shadow-[0_22px_55px_-18px_rgba(0,0,0,0.92)] backdrop-blur-xl"
              : "h-17 max-w-7xl rounded-full border border-white/10 bg-[#0A0A0E]/45 px-4 sm:px-6 backdrop-blur-md"
          )}
        >
          {/* Left: Hanok Emblem + DAMI Wordmark + Live Status */}
          <div className="flex items-center gap-3.5 min-w-0">
            <Link
              href="/"
              className="group flex items-center gap-3 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E8C476]"
              aria-label="Dami Korean Kitchen & Sushi Home"
            >
              <span className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full border border-[#E8C476]/45 bg-[#111116] p-1.5 transition-transform duration-300 group-hover:scale-105 group-hover:border-[#F5D993]">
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
              <span className="flex flex-col leading-none">
                <span className="font-serif text-lg sm:text-xl font-semibold tracking-[0.22em] text-[#F5F1E8]">
                  DAMI
                </span>
                <span className="mt-0.5 text-[9px] font-medium uppercase tracking-[0.22em] text-[#E8C476]">
                  Seoul · Dorobanți
                </span>
              </span>
            </Link>

            {status && (
              <span className="hidden xl:inline-flex whitespace-nowrap shrink-0 items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[10px] font-medium tracking-wide text-[#D4D4D8]">
                <span
                  aria-hidden="true"
                  className={cn(
                    "h-1.5 w-1.5 rounded-full",
                    status.isOpen
                      ? "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]"
                      : "bg-[#E8C476]"
                  )}
                />
                {status.label}
              </span>
            )}
          </div>

          {/* Center: Floating Cinema Dock Links */}
          <nav
            aria-label="Main navigation"
            className="hidden lg:flex items-center gap-1 rounded-full border border-white/8 bg-white/[0.03] px-1.5 py-1"
          >
            {primaryLinks.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-medium tracking-[0.06em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8C476]",
                    active
                      ? "bg-[#E8C476]/16 text-[#F5D993] border border-[#E8C476]/35"
                      : "text-[#D4D4D8] hover:text-[#F5F1E8] hover:bg-white/[0.05] border border-transparent"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right: Phone + Magnetic Reserve Pill + Curtain Trigger */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <a
              href={phoneHref}
              className="hidden md:inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-semibold text-[#D4D4D8] transition-colors hover:text-[#F5D993] tabular-nums"
              aria-label={`Call Dami at ${phone}`}
            >
              <Phone className="h-3.5 w-3.5 text-[#E8C476]" aria-hidden="true" />
              <span className="hidden xl:inline">{phone}</span>
            </a>

            <Link
              href="/reservations"
              className="inline-flex h-9 items-center justify-center rounded-full bg-gradient-to-r from-[#E8C476] to-[#D4A752] px-4 sm:px-5 text-xs font-bold uppercase tracking-[0.14em] text-[#070709] shadow-[0_0_24px_rgba(232,196,118,0.28)] transition-all duration-200 hover:scale-[1.03] hover:from-[#F5D993] hover:to-[#E8C476] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5D993]"
            >
              Reserve
            </Link>

            <button
              type="button"
              onClick={() => setCurtainOpen(true)}
              aria-expanded={curtainOpen}
              aria-controls="dami-curtain-menu"
              aria-label="Open full-screen navigation menu"
              className="inline-flex h-9 items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-3 sm:px-3.5 text-xs font-medium tracking-[0.12em] uppercase text-[#F5F1E8] transition-colors hover:border-[#E8C476]/55 hover:text-[#F5D993] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8C476]"
            >
              <Compass className="h-3.5 w-3.5 text-[#E8C476]" aria-hidden="true" />
              <span className="hidden sm:inline">Explore</span>
            </button>
          </div>
        </div>
      </header>

      {/* Full-Screen Cinematic Curtain Navigation Overlay (pure CSS transition, zero framer-motion) */}
      <div
        id="dami-curtain-menu"
        role="dialog"
        aria-modal="true"
        aria-hidden={!curtainOpen}
        aria-label="Dami navigation directory"
        inert={!curtainOpen ? true : undefined}
        className={cn(
          "fixed inset-0 z-[70] flex flex-col overflow-y-auto bg-[#070709]/96 backdrop-blur-2xl transition-opacity duration-300 ease-out",
          curtainOpen
            ? "pointer-events-auto opacity-100 visible"
            : "pointer-events-none opacity-0 invisible"
        )}
      >
        {curtainOpen && (
          <>
            {/* Top Bar */}
            <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-5 sm:px-8 border-b border-[#E8C476]/15">
              <span className="inline-flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.26em] text-[#E8C476]">
                <span lang="ko" className="font-[family-name:var(--font-noto-serif-kr)]">
                  다미 탐색
                </span>
                <span className="text-white/25">·</span>
                <span>Directory</span>
              </span>
              <button
                type="button"
                onClick={() => setCurtainOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex h-10 items-center gap-2 rounded-full border border-[#E8C476]/35 bg-white/[0.04] px-4 text-xs font-semibold uppercase tracking-[0.14em] text-[#F5F1E8] hover:bg-[#E8C476] hover:text-[#070709] transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
                Close
              </button>
            </div>

            {/* Body */}
            <div className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 gap-10 px-4 py-8 sm:px-8 lg:grid-cols-12 lg:items-center lg:py-12">
              <nav aria-label="Full directory navigation" className="lg:col-span-7 space-y-1.5">
                {curtainLinks.map((item, idx) => {
                  const isActive = pathname === item.href;
                  return (
                    <div
                      key={item.href}
                      style={{
                        transitionDelay: `${idx * 30}ms`,
                      }}
                      className="transition-all duration-300 ease-out translate-x-0 opacity-100 starting:-translate-x-4 starting:opacity-0"
                    >
                      <Link
                        href={item.href}
                        onClick={() => setCurtainOpen(false)}
                        onMouseEnter={() => setHoveredIdx(idx)}
                        onFocus={() => setHoveredIdx(idx)}
                        className={cn(
                          "group flex items-center justify-between gap-4 border-b border-white/8 py-3.5 sm:py-4 transition-colors",
                          isActive ? "text-[#F5D993]" : "text-[#F5F1E8] hover:text-[#F5D993]"
                        )}
                      >
                        <div className="flex items-baseline gap-4 min-w-0">
                          <span className="text-[11px] font-mono text-[#E8C476]/70 tabular-nums">
                            0{idx + 1}
                          </span>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-baseline gap-3">
                              <span className="font-serif text-3xl sm:text-4xl lg:text-[2.65rem] font-medium tracking-tight leading-none">
                                {item.label}
                              </span>
                              <span
                                lang="ko"
                                className="font-[family-name:var(--font-noto-serif-kr)] text-xs tracking-[0.18em] text-[#E8C476]/75"
                              >
                                {item.ko}
                              </span>
                            </div>
                            <p className="mt-1 text-xs text-[#A1A1AA] truncate">
                              {item.meta}
                            </p>
                          </div>
                        </div>
                        <ArrowUpRight
                          className="h-5 w-5 shrink-0 text-[#E8C476]/50 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-[#F5D993]"
                          aria-hidden="true"
                        />
                      </Link>
                    </div>
                  );
                })}
              </nav>

              {/* Right Preview Window & Direct Location Details */}
              <div className="hidden lg:flex lg:col-span-5 flex-col gap-6">
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-sm border border-[#E8C476]/25 bg-[#121218]">
                  <Image
                    key={activePreview.image}
                    src={activePreview.image}
                    alt={activePreview.label}
                    fill
                    sizes="40vw"
                    loading="lazy"
                    fetchPriority="low"
                    className="object-cover transition-transform duration-700 hover:scale-105 opacity-90"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#070709]/90 via-transparent to-transparent"
                  />
                  <div className="absolute inset-x-5 bottom-5">
                    <p
                      lang="ko"
                      className="font-[family-name:var(--font-noto-serif-kr)] text-xs tracking-[0.2em] text-[#F5D993]"
                    >
                      {activePreview.ko}
                    </p>
                    <p className="mt-1 font-serif text-2xl font-semibold text-[#F5F1E8]">
                      {activePreview.label}
                    </p>
                  </div>
                </div>

                <div className="rounded-sm border border-white/10 bg-white/[0.03] p-5 space-y-3 text-xs text-[#D4D4D8]">
                  <p className="flex items-start gap-2.5">
                    <MapPin className="h-4 w-4 shrink-0 text-[#E8C476] mt-0.5" aria-hidden="true" />
                    <span>
                      Strada Grigore Alexandrescu 106A, Sector 1, Dorobanți · 6 min from
                      Piața Victoriei Metro (M1/M2)
                    </span>
                  </p>
                  <p className="flex items-center gap-2.5">
                    <Clock className="h-4 w-4 shrink-0 text-[#E8C476]" aria-hidden="true" />
                    <span>Mon – Sat 12:00 – 22:00 · Sun 12:00 – 21:00</span>
                  </p>
                  <p className="flex items-center gap-2.5">
                    <Phone className="h-4 w-4 shrink-0 text-[#E8C476]" aria-hidden="true" />
                    <a
                      href={phoneHref}
                      className="font-semibold text-[#F5D993] hover:underline tabular-nums"
                    >
                      {phone}
                    </a>
                  </p>
                  <SocialLinks socialLinks={socialLinks} variant="pill" className="pt-2 border-t border-white/10" />
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}
