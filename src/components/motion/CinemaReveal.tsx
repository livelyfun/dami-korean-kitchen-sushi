"use client";

import * as React from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

interface CinemaRevealProps {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  as?: "div" | "section" | "article";
}

/**
 * Lightweight editorial scroll reveal using native IntersectionObserver + CSS.
 * Renders visibly by default during SSR and under `prefers-reduced-motion: reduce`.
 */
export function CinemaReveal({
  children,
  delay = 0,
  y = 18,
  className,
  as = "div",
}: CinemaRevealProps) {
  const prefersReduced = useReducedMotion();
  const ref = React.useRef<HTMLElement | null>(null);
  const [visible, setVisible] = React.useState(true);

  React.useEffect(() => {
    if (prefersReduced || !ref.current || typeof IntersectionObserver === "undefined") {
      return;
    }

    const rect = ref.current.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.95) {
      return;
    }

    setVisible(false);
    const el = ref.current;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [prefersReduced]);

  const Tag = as;

  return (
    <Tag
      ref={ref as React.RefObject<never>}
      style={
        prefersReduced
          ? undefined
          : {
              transitionProperty: "opacity, transform",
              transitionDuration: "520ms",
              transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
              transitionDelay: `${Math.round(delay * 1000)}ms`,
              opacity: visible ? 1 : 0,
              transform: visible ? "translate3d(0, 0, 0)" : `translate3d(0, ${y}px, 0)`,
            }
      }
      className={className}
    >
      {children}
    </Tag>
  );
}
