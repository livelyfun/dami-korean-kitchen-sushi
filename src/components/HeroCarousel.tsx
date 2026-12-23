"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, m, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Pause,
  Play,
  Star,
} from "lucide-react";
import {
  CINEMA_EASE,
  MOTION_DURATIONS,
  getVerifiedVideoUrl,
  getWebmVariant,
} from "@/lib/motion";
import { SmartImage } from "@/components/media/SmartImage";
import { TransitionLink } from "@/components/navigation/TransitionLink";
import type { HeroSlide } from "@/lib/types";

const EmberAtmosphereCanvas = dynamic(
  () =>
    import("@/components/three/EmberAtmosphereCanvas").then(
      (mod) => mod.EmberAtmosphereCanvas
    ),
  { ssr: false }
);

const SLIDE_DURATION_MS = 7800;

interface HeroCarouselProps {
  slides: HeroSlide[];
  defaultVideoUrl?: string;
}

function getShortChapterLabel(slide: HeroSlide, idx: number): string {
  const s = `${slide.slug} ${slide.title}`.toLowerCase();
  if (s.includes("signature-korean-kitchen") || s.includes("bibimbap")) return "Kitchen";
  if (s.includes("bbq") || s.includes("bulgogi")) return "Korean BBQ";
  if (s.includes("sushi") || s.includes("oshi")) return "Sushi Bar";
  return `Scene 0${idx + 1}`;
}

export function HeroCarousel({ slides }: HeroCarouselProps) {
  const prefersReducedMotion = useReducedMotion();
  const [index, setIndex] = React.useState(0);
  const [isPlaying, setIsPlaying] = React.useState(true);
  const [saveData, setSaveData] = React.useState(false);
  const [mountedSlides, setMountedSlides] = React.useState<number[]>([0]);
  const [showEmbers, setShowEmbers] = React.useState(false);

  const ensureSlidesMounted = React.useCallback((targets: number[]) => {
    setMountedSlides((prev) => {
      const next = [...prev];
      let changed = false;
      for (const t of targets) {
        if (!next.includes(t)) {
          next.push(t);
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, []);

  // Persistent dual-deck A/B video architecture for genuine filmed CMS footage.
  // Excludes audited synthetic ffmpeg/Google-Maps slideshow MP4s automatically.
  const deckARef = React.useRef<HTMLVideoElement | null>(null);
  const deckBRef = React.useRef<HTMLVideoElement | null>(null);
  const loadedSrcRef = React.useRef<{ a: string | null; b: string | null }>({
    a: null,
    b: null,
  });
  const activeDeckRef = React.useRef<"a" | "b">("a");
  const [visibleDeck, setVisibleDeck] = React.useState<"a" | "b" | null>(null);

  const safeSlides = React.useMemo(
    () => (slides.length > 0 ? slides : []),
    [slides]
  );
  const count = safeSlides.length;
  const active = safeSlides[index % Math.max(1, count)] ?? safeSlides[0];
  const verifiedVideos = React.useMemo(
    () => safeSlides.map((s) => getVerifiedVideoUrl(s.videoUrl)),
    [safeSlides]
  );
  const hasGenuineVideo = verifiedVideos.some(Boolean);
  const allowMotion = isPlaying && !prefersReducedMotion;

  React.useEffect(() => {
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } })
      .connection;
    if (!conn?.saveData) return;
    const raf = window.requestAnimationFrame(() => setSaveData(true));
    return () => window.cancelAnimationFrame(raf);
  }, []);

  // Defer second hero slide preload until after initial paint so Slide 0 owns LCP bandwidth
  React.useEffect(() => {
    if (count <= 1 || saveData) return;
    const nextIdx = (index + 1) % count;
    const delay = index === 0 ? 2500 : 120;
    const timer = window.setTimeout(() => {
      ensureSlidesMounted([index, nextIdx]);
    }, delay);
    return () => window.clearTimeout(timer);
  }, [count, index, saveData, ensureSlidesMounted]);

  // Mount ambient Ember canvas after idle paint on desktop only
  React.useEffect(() => {
    if (prefersReducedMotion || saveData) return;
    const isDesktop = window.matchMedia("(min-width: 768px)").matches;
    if (!isDesktop) return;

    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (win.requestIdleCallback) {
      const idleId = win.requestIdleCallback(() => setShowEmbers(true), {
        timeout: 1200,
      });
      return () => win.cancelIdleCallback?.(idleId);
    }
    const timer = window.setTimeout(() => setShowEmbers(true), 750);
    return () => window.clearTimeout(timer);
  }, [prefersReducedMotion, saveData]);

  // Auto-advance chapters with synchronized timing
  React.useEffect(() => {
    if (count <= 1 || !allowMotion) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => {
        const next = (prev + 1) % count;
        ensureSlidesMounted([next, (next + 1) % count]);
        return next;
      });
    }, SLIDE_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [count, allowMotion, ensureSlidesMounted]);

  // Imperatively preload the target genuine video on the standby deck (zero re-render thrash)
  React.useEffect(() => {
    if (!hasGenuineVideo || saveData || prefersReducedMotion) return;

    const currentVideo = verifiedVideos[index] ?? null;
    const activeDeck = activeDeckRef.current;
    const activeEl = activeDeck === "a" ? deckARef.current : deckBRef.current;
    const standbyDeck: "a" | "b" = activeDeck === "a" ? "b" : "a";
    const standbyEl = standbyDeck === "a" ? deckARef.current : deckBRef.current;

    if (!currentVideo) {
      deckARef.current?.pause();
      deckBRef.current?.pause();
      const raf = window.requestAnimationFrame(() => setVisibleDeck(null));
      return () => window.cancelAnimationFrame(raf);
    }

    if (loadedSrcRef.current[activeDeck] === currentVideo && activeEl) {
      if (allowMotion) activeEl.play().catch(() => {});
      else activeEl.pause();
      return;
    }

    if (!standbyEl) return;
    const webm = getWebmVariant(currentVideo);
    standbyEl.innerHTML = "";
    if (webm) {
      const ws = document.createElement("source");
      ws.src = webm;
      ws.type = "video/webm";
      standbyEl.appendChild(ws);
    }
    const ms = document.createElement("source");
    ms.src = currentVideo;
    ms.type = "video/mp4";
    standbyEl.appendChild(ms);
    loadedSrcRef.current[standbyDeck] = currentVideo;
    standbyEl.load();
  }, [index, hasGenuineVideo, saveData, prefersReducedMotion, verifiedVideos, allowMotion]);

  // Cleanly pause & release video buffers on unmount / route navigation
  React.useEffect(() => {
    const a = deckARef.current;
    const b = deckBRef.current;
    return () => {
      for (const v of [a, b]) {
        if (!v) continue;
        v.pause();
        v.innerHTML = "";
        v.removeAttribute("src");
        v.load();
      }
    };
  }, []);

  if (!active) return null;

  const goToSlide = (target: number) => {
    const next = ((target % count) + count) % count;
    ensureSlidesMounted([next, (next + 1) % count]);
    setIndex(next);
  };
  const prevSlide = () => goToSlide(index - 1);
  const nextSlide = () => goToSlide(index + 1);

  const handleDeckCanPlay = (deck: "a" | "b") => {
    const el = deck === "a" ? deckARef.current : deckBRef.current;
    const other = deck === "a" ? deckBRef.current : deckARef.current;
    if (el && allowMotion) {
      el.play().catch(() => {});
    }
    activeDeckRef.current = deck;
    setVisibleDeck(deck);
    // Pause outgoing deck after crossfade completes so only 1 video decodes at rest
    if (other) {
      window.setTimeout(() => other.pause(), MOTION_DURATIONS.crossfade * 1000 + 80);
    }
  };

  const activeVideoUrl = verifiedVideos[index] ?? null;

  return (
    <section
      aria-label="Featured Dami Dishes and Atmosphere Showcase"
      className="relative overflow-hidden bg-[#070709] text-[#F5F1E8]"
    >
      <div className="relative flex min-h-[92svh] w-full items-center pt-24 pb-28 sm:pt-28 sm:pb-24">
        {/* Background Matched Dark-Slate Studio Photography — Seamless Cross-Dissolve */}
        <div className="absolute inset-0 z-0 overflow-hidden bg-[#070709]">
          {safeSlides.map((slide, i) => {
            const isCurrent = i === index;
            if (!isCurrent && !mountedSlides.includes(i)) return null;
            return (
              <div
                key={slide.slug}
                aria-hidden={!isCurrent}
                style={{
                  transition: `opacity ${MOTION_DURATIONS.crossfade}s cubic-bezier(0.22, 1, 0.36, 1), transform ${SLIDE_DURATION_MS + 1200}ms cubic-bezier(0.22, 1, 0.36, 1)`,
                  opacity: isCurrent ? 1 : 0,
                  transform:
                    prefersReducedMotion || !isCurrent
                      ? "scale(1)"
                      : "scale(1.045)",
                }}
                className={`absolute inset-0 ${isCurrent ? "will-change-[opacity,transform]" : ""}`}
              >
                <SmartImage
                  src={slide.imageUrl}
                  alt={slide.imageAlt}
                  fill
                  quality={80}
                  priority={i === 0}
                  fetchPriority={i === 0 ? "high" : "low"}
                  loading={i === 0 ? "eager" : "lazy"}
                  sizes="100vw"
                  className="object-cover object-center brightness-[0.84] contrast-[1.06] saturate-[1.05]"
                />
              </div>
            );
          })}
        </div>

        {/* Dual-Deck A/B Video Layers (active ONLY when genuine filmed footage is uploaded) */}
        {hasGenuineVideo && !saveData && !prefersReducedMotion && (
          <div aria-hidden="true" className="absolute inset-0 z-[1] overflow-hidden">
            {(["a", "b"] as const).map((deck) => {
              const isShowing = visibleDeck === deck && Boolean(activeVideoUrl);
              return (
                <video
                  key={deck}
                  ref={deck === "a" ? deckARef : deckBRef}
                  muted
                  loop
                  playsInline
                  preload="auto"
                  onCanPlay={() => handleDeckCanPlay(deck)}
                  style={{
                    transition: `opacity ${MOTION_DURATIONS.crossfade}s cubic-bezier(0.22, 1, 0.36, 1)`,
                    opacity: isShowing ? 0.88 : 0,
                  }}
                  className="absolute inset-0 h-full w-full object-cover object-center brightness-[0.84] contrast-[1.06]"
                />
              );
            })}
          </div>
        )}

        {/* Anamorphic Charcoal & Warm Obsidian Color-Grade Scrims */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[2] bg-gradient-to-r from-[#070709]/95 via-[#070709]/72 to-[#070709]/25"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[2] bg-gradient-to-t from-[#070709] via-transparent to-[#070709]/50"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[2] bg-[radial-gradient(ellipse_55%_55%_at_72%_48%,rgba(232,196,118,0.08),transparent_70%)]"
        />

        {/* Subtle 3D Hearth Ember & Lantern Atmosphere (deferred, desktop-only, pauses offscreen) */}
        {showEmbers && !prefersReducedMotion && !saveData && (
          <div className="pointer-events-none absolute inset-0 z-[3]">
            <EmberAtmosphereCanvas density={28} />
          </div>
        )}

        {/* Main Editorial Content */}
        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Left Editorial Typography — Synchronized with Chapter Dissolve */}
          <div className="max-w-2xl">
            <div className="mb-5 inline-flex flex-wrap items-center gap-2.5 rounded-full border border-[#E8C476]/30 bg-[#0A0A0E]/68 px-3.5 py-1.5 backdrop-blur-md text-xs text-[#E4E4E7]">
              <span className="inline-flex items-center gap-1 font-semibold text-[#F5D993]">
                <Star className="h-3.5 w-3.5 fill-[#F5D993]" aria-hidden="true" />
                4.7
              </span>
              <span className="text-white/30">•</span>
              <span>Google Maps Verified · Dorobanți, Bucharest</span>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              <m.div
                key={active.slug}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.46,
                  ease: CINEMA_EASE,
                }}
              >
                <div className="mb-3 inline-flex items-center gap-3">
                  <span
                    className="h-px w-10 bg-gradient-to-r from-[#E8C476] to-transparent"
                    aria-hidden="true"
                  />
                  <span
                    lang="ko"
                    className="font-[family-name:var(--font-noto-serif-kr)] text-xs sm:text-sm tracking-[0.26em] text-[#F5D993]"
                  >
                    {active.eyebrowKo}
                  </span>
                </div>

                <h1 className="font-serif text-4xl sm:text-6xl lg:text-[4.35rem] font-semibold leading-[1.03] tracking-tight text-[#F5F1E8]">
                  {active.title}
                </h1>

                <p className="mt-6 text-sm sm:text-base lg:text-lg leading-relaxed text-[#D4D4D8] max-w-xl">
                  {active.description}
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3.5">
                  <TransitionLink
                    href={active.ctaHref}
                    className="inline-flex h-12 items-center gap-2 rounded-full bg-gradient-to-r from-[#E8C476] to-[#D4A752] px-7 text-xs sm:text-sm font-bold uppercase tracking-[0.14em] text-[#070709] shadow-[0_0_32px_rgba(232,196,118,0.28)] transition-all hover:scale-[1.03] hover:from-[#F5D993] hover:to-[#E8C476]"
                  >
                    {active.ctaLabel}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </TransitionLink>
                  <TransitionLink
                    href="/reservations"
                    className="inline-flex h-12 items-center justify-center rounded-full border border-[#F5F1E8]/30 bg-white/[0.04] px-7 text-xs sm:text-sm font-semibold uppercase tracking-[0.14em] text-[#F5F1E8] backdrop-blur-md transition-colors hover:border-[#F5D993] hover:text-[#F5D993]"
                  >
                    Book a Table
                  </TransitionLink>
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-4 text-xs text-[#C4C4CC]">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-[#E8C476]" aria-hidden="true" />
                    Strada Grigore Alexandrescu 106A, Sector 1 · 6 min from Piața Victoriei Metro
                  </span>
                </div>
              </m.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Bottom Editorial Chapter Scrubber Bar */}
        <div className="absolute inset-x-4 bottom-5 sm:inset-x-8 sm:bottom-7 z-20 mx-auto max-w-7xl flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {count > 1 ? (
            <div className="flex flex-wrap items-center gap-2">
              {safeSlides.map((slide, i) => {
                const isCurrent = i === index;
                return (
                  <button
                    key={slide.slug}
                    type="button"
                    onClick={() => goToSlide(i)}
                    aria-label={`Show chapter ${i + 1}: ${slide.title}`}
                    aria-current={isCurrent ? "true" : undefined}
                    className={`relative overflow-hidden rounded-full border px-3.5 py-1.5 text-[11px] font-medium tracking-[0.08em] backdrop-blur-md transition-colors cursor-pointer ${
                      isCurrent
                        ? "border-[#E8C476]/60 bg-[#0E0E14]/85 text-[#F5D993]"
                        : "border-white/15 bg-[#070709]/55 text-[#A1A1AA] hover:border-[#E8C476]/40 hover:text-[#F5F1E8]"
                    }`}
                  >
                    <span className="relative z-10 inline-flex items-center gap-1.5">
                      <span className="font-mono text-[10px] opacity-80">
                        0{i + 1}
                      </span>
                      <span>{getShortChapterLabel(slide, i)}</span>
                    </span>
                    {isCurrent && allowMotion && (
                      <m.span
                        key={`${slide.slug}-${index}-${isPlaying}`}
                        aria-hidden="true"
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{
                          duration: SLIDE_DURATION_MS / 1000,
                          ease: "linear",
                        }}
                        className="absolute inset-x-0 bottom-0 h-[2px] origin-left bg-gradient-to-r from-[#E8C476] to-[#F5D993]"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          ) : (
            <div />
          )}

          {count > 1 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={prevSlide}
                aria-label="Previous chapter"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/18 bg-[#070709]/68 text-[#F5F1E8] backdrop-blur-md hover:border-[#E8C476] hover:text-[#F5D993] transition-colors cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              {!prefersReducedMotion && (
                <button
                  type="button"
                  onClick={() => setIsPlaying((p) => !p)}
                  aria-label={isPlaying ? "Pause showcase" : "Play showcase"}
                  className="inline-flex h-8 items-center gap-1.5 rounded-full border border-white/18 bg-[#070709]/68 px-3.5 text-[11px] font-medium text-[#F5F1E8] backdrop-blur-md hover:border-[#E8C476] hover:text-[#F5D993] transition-colors cursor-pointer"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Play</span>
                    </>
                  )}
                </button>
              )}
              <button
                type="button"
                onClick={nextSlide}
                aria-label="Next chapter"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/18 bg-[#070709]/68 text-[#F5F1E8] backdrop-blur-md hover:border-[#E8C476] hover:text-[#F5D993] transition-colors cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
