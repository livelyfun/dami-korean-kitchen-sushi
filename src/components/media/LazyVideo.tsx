"use client";

import * as React from "react";
import Image from "next/image";
import { Play } from "lucide-react";
import { optimizeMediaUrl } from "@/lib/media";
import { cn } from "@/lib/utils";

interface LazyVideoProps {
  src: string;
  poster: string;
  posterAlt: string;
  width?: number;
  height?: number;
  ariaLabel: string;
  className?: string;
  caption?: string;
  eyebrow?: string;
  title?: string;
  autoMountOnView?: boolean;
}

/**
 * Modern Web Guidance: lazy-load-video-and-audio
 * Renders a lightweight AVIF/WebP poster facade with 0 video bytes fetched until
 * the user clicks Play (or the element enters the viewport when autoMountOnView
 * is enabled and motion/data preferences permit).
 */
export function LazyVideo({
  src,
  poster,
  posterAlt,
  width = 1280,
  height = 720,
  ariaLabel,
  className,
  caption,
  eyebrow = "Cinema Reel",
  title,
  autoMountOnView = false,
}: LazyVideoProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = React.useState(false);
  const [userInitiated, setUserInitiated] = React.useState(false);

  React.useEffect(() => {
    if (!autoMountOnView || mounted) return;
    const node = containerRef.current;
    if (!node) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } })
      .connection;
    if (prefersReduced || conn?.saveData) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setMounted(true);
          observer.disconnect();
        }
      },
      { rootMargin: "200px 0px" }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [autoMountOnView, mounted]);

  const handlePlay = () => {
    setUserInitiated(true);
    setMounted(true);
  };

  const resolvedPoster = optimizeMediaUrl(poster, width);

  return (
    <div ref={containerRef} className={cn("w-full", className)}>
      <div className="relative overflow-hidden rounded-sm border border-[#E8C476]/20 bg-[#0A0A0E] aspect-video shadow-[0_28px_70px_-28px_rgba(0,0,0,0.85)]">
        {mounted ? (
          <video
            src={src}
            poster={resolvedPoster}
            width={width}
            height={height}
            controls
            autoPlay={userInitiated}
            playsInline
            preload={userInitiated ? "metadata" : "none"}
            {...({ loading: "lazy" } as Record<string, string>)}
            aria-label={ariaLabel}
            className="h-full w-full object-cover"
          />
        ) : (
          <button
            type="button"
            onClick={handlePlay}
            aria-label={`Play video: ${ariaLabel}`}
            className="group relative block h-full w-full cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8C476]"
          >
            <Image
              src={resolvedPoster}
              alt={posterAlt}
              fill
              sizes="(max-width: 1024px) 100vw, 60vw"
              loading="lazy"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-105 opacity-90"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#070709]/85 via-[#070709]/25 to-[#070709]/20"
            />

            {/* Editorial Play Trigger */}
            <span className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-4">
              <span className="flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-full border border-[#E8C476]/70 bg-[#0B0B0F]/75 text-[#F5D993] shadow-[0_0_40px_rgba(232,196,118,0.28)] backdrop-blur-md transition-all duration-300 group-hover:scale-110 group-hover:border-[#F5D993] group-hover:bg-[#E8C476] group-hover:text-[#070709]">
                <Play className="ml-1 h-6 w-6 sm:h-7 sm:w-7 fill-current" aria-hidden="true" />
              </span>
              <span className="rounded-full border border-white/15 bg-[#070709]/75 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#F5F1E8] backdrop-blur-sm">
                {eyebrow}
              </span>
            </span>

            {title && (
              <span className="absolute inset-x-4 bottom-3 sm:inset-x-6 sm:bottom-4 font-serif text-lg sm:text-xl font-medium text-[#F5F1E8] drop-shadow">
                {title}
              </span>
            )}
          </button>
        )}
      </div>

      {caption && (
        <p className="mt-2.5 text-[11px] leading-relaxed text-[#A1A1AA]">
          {caption}
        </p>
      )}
    </div>
  );
}
