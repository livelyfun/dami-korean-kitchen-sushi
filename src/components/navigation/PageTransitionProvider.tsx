"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";

export type TransitionPhase = "idle" | "entering" | "holding" | "exiting";

interface ChapterMeta {
  ko: string;
  label: string;
}

const ROUTE_CHAPTERS: Record<string, ChapterMeta> = {
  "/": { ko: "다미", label: "Dami Sanctuary" },
  "/menu": { ko: "차림표", label: "Full Menu" },
  "/korean-bbq-bucharest": { ko: "코리안 바비큐", label: "Korean B.B.Q" },
  "/sushi-bar-dorobanti": { ko: "스시 바", label: "Sushi Bar" },
  "/lunch-special": { ko: "런치 스페셜", label: "Lunch Specials" },
  "/korean-dining-guide": { ko: "미식 가이드", label: "Dining Guide" },
  "/reservations": { ko: "테이블 예약", label: "Reservations" },
};

function resolveChapter(href: string): ChapterMeta {
  const cleanPath = (href.split(/[?#]/)[0] || "/").replace(/\/+$/, "") || "/";
  return (
    ROUTE_CHAPTERS[cleanPath] ?? {
      ko: "다미",
      label: "Dami Bucharest",
    }
  );
}

interface PageTransitionContextValue {
  phase: TransitionPhase;
  navigate: (href: string, customLabel?: string) => void;
}

const PageTransitionContext =
  React.createContext<PageTransitionContextValue | null>(null);

export function usePageTransition(): PageTransitionContextValue {
  const ctx = React.useContext(PageTransitionContext);
  if (!ctx) {
    return {
      phase: "idle",
      navigate: (href: string) => {
        if (typeof window !== "undefined") window.location.assign(href);
      },
    };
  }
  return ctx;
}

/**
 * Fast, silky Smoked-Obsidian & Brushed-Gold Editorial Veil page transition.
 * Cuts perceived wait time in half compared to a heavy blocking curtain:
 * 220ms veil sweep -> push route at 170ms -> 340ms upward dissolve reveal.
 * Never interferes with browser Back/Forward history (`popstate`).
 */
export function PageTransitionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();

  const [phase, setPhase] = React.useState<TransitionPhase>("idle");
  const [chapter, setChapter] = React.useState<ChapterMeta>(ROUTE_CHAPTERS["/"]);

  const pendingTargetRef = React.useRef<string | null>(null);
  const pendingHashRef = React.useRef<string | null>(null);
  const enterTimerRef = React.useRef<number>(0);
  const exitTimerRef = React.useRef<number>(0);
  const safetyTimerRef = React.useRef<number>(0);
  const settleTimerRef = React.useRef<number>(0);
  const phaseRef = React.useRef<TransitionPhase>("idle");

  React.useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  const clearTimers = React.useCallback(() => {
    window.clearTimeout(enterTimerRef.current);
    window.clearTimeout(exitTimerRef.current);
    window.clearTimeout(safetyTimerRef.current);
    window.clearTimeout(settleTimerRef.current);
  }, []);

  React.useEffect(() => clearTimers, [clearTimers]);

  const triggerExit = React.useCallback(() => {
    window.clearTimeout(safetyTimerRef.current);
    window.clearTimeout(exitTimerRef.current);
    window.clearTimeout(settleTimerRef.current);

    // Pause any stray playing media before showing the next route
    document.querySelectorAll("video").forEach((v) => {
      try {
        v.pause();
      } catch {
        // ignore
      }
    });

    if (pendingHashRef.current) {
      const targetId = pendingHashRef.current;
      pendingHashRef.current = null;
      const el = document.getElementById(targetId);
      if (el) el.scrollIntoView({ behavior: "auto" });
    } else {
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    }

    pendingTargetRef.current = null;

    exitTimerRef.current = window.setTimeout(() => {
      setPhase("exiting");
      settleTimerRef.current = window.setTimeout(() => {
        setPhase("idle");
        const main = document.getElementById("main-content");
        if (main) main.focus({ preventScroll: true });
      }, 360);
    }, 36);
  }, []);

  React.useEffect(() => {
    if (
      (phaseRef.current === "holding" || phaseRef.current === "entering") &&
      pendingTargetRef.current !== null &&
      pathname === pendingTargetRef.current
    ) {
      const raf = window.requestAnimationFrame(triggerExit);
      return () => window.cancelAnimationFrame(raf);
    }
  }, [pathname, triggerExit]);

  const navigate = React.useCallback(
    (href: string, customLabel?: string) => {
      const prefersReduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (prefersReduced) {
        router.push(href);
        return;
      }

      if (phaseRef.current === "entering" || phaseRef.current === "holding") {
        return;
      }

      const [rawPathAndQuery, rawHash] = href.split("#");
      const [rawPath, rawQuery] = (rawPathAndQuery || "/").split("?");
      const targetPath = (rawPath || "/").replace(/\/+$/, "") || "/";
      const currentPath = (pathname || "/").replace(/\/+$/, "") || "/";

      if (targetPath === currentPath && !rawQuery) {
        if (rawHash) {
          document.getElementById(rawHash)?.scrollIntoView({ behavior: "smooth" });
        }
        return;
      }

      clearTimers();
      const nextChapter = resolveChapter(targetPath);
      setChapter(customLabel ? { ...nextChapter, label: customLabel } : nextChapter);

      pendingTargetRef.current = targetPath;
      pendingHashRef.current = rawHash || null;

      router.prefetch(href);
      setPhase("entering");

      enterTimerRef.current = window.setTimeout(() => {
        setPhase("holding");
        router.push(href, { scroll: false });

        safetyTimerRef.current = window.setTimeout(() => {
          if (phaseRef.current === "holding") {
            triggerExit();
          }
        }, targetPath === currentPath ? 140 : 650);
      }, 170);
    },
    [clearTimers, pathname, router, triggerExit]
  );

  const veilVisible = phase === "entering" || phase === "holding";

  return (
    <PageTransitionContext.Provider value={{ phase, navigate }}>
      {children}

      {/* Sleek Smoked-Obsidian & Brushed-Gold Editorial Veil */}
      <div
        aria-hidden="true"
        data-transition-phase={phase}
        style={{
          opacity: veilVisible ? 1 : 0,
          transition:
            phase === "entering"
              ? "opacity 220ms cubic-bezier(0.76, 0, 0.24, 1)"
              : phase === "exiting"
                ? "opacity 340ms cubic-bezier(0.22, 1, 0.36, 1)"
                : "none",
        }}
        className={`fixed inset-0 z-[85] flex flex-col items-center justify-center bg-[#070709]/88 backdrop-blur-md ${
          phase === "idle" ? "pointer-events-none invisible" : "pointer-events-auto visible"
        }`}
      >
        {/* Top Luminous Gold Horizon Line */}
        <div
          style={{
            transform:
              phase === "entering" || phase === "holding"
                ? "scaleX(1)"
                : "scaleX(0)",
            transition:
              phase === "entering"
                ? "transform 280ms cubic-bezier(0.22, 1, 0.36, 1)"
                : "transform 260ms ease-out",
          }}
          className="absolute inset-x-0 top-0 h-[2px] origin-left bg-gradient-to-r from-[#C83E2B] via-[#F5D993] to-[#E8C476] shadow-[0_0_20px_rgba(245,217,147,0.6)]"
        />

        {/* Subtle Center Chapter Whisper */}
        <div
          style={{
            opacity: veilVisible ? 1 : 0,
            transform: veilVisible
              ? "translate3d(0, 0, 0)"
              : "translate3d(0, -10px, 0)",
            transition:
              "opacity 200ms ease, transform 300ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
          className="flex flex-col items-center gap-2.5 text-center px-6"
        >
          <span
            lang="ko"
            className="font-[family-name:var(--font-noto-serif-kr)] text-[11px] tracking-[0.34em] text-[#E8C476]"
          >
            {chapter.ko}
          </span>
          <p className="font-serif text-3xl sm:text-4xl font-semibold tracking-[0.05em] text-[#F5F1E8]">
            {chapter.label}
          </p>
          <span className="h-px w-16 bg-gradient-to-r from-transparent via-[#E8C476]/80 to-transparent" />
        </div>
      </div>
    </PageTransitionContext.Provider>
  );
}
