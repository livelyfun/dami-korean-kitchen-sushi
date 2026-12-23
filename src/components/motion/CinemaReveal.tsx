"use client";

import * as React from "react";
import { m, useReducedMotion } from "framer-motion";
import { CINEMA_EASE, MOTION_DURATIONS, VIEWPORT_ONCE } from "@/lib/motion";

interface CinemaRevealProps {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  as?: "div" | "section" | "article";
}

/**
 * Unified editorial scroll reveal using shared CINEMA_EASE and VIEWPORT_ONCE.
 * Renders immediately in its final state under `prefers-reduced-motion: reduce`.
 */
export function CinemaReveal({
  children,
  delay = 0,
  y = 18,
  className,
  as = "div",
}: CinemaRevealProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    const Tag = as;
    return <Tag className={className}>{children}</Tag>;
  }

  const MotionTag = as === "section" ? m.section : as === "article" ? m.article : m.div;

  return (
    <MotionTag
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT_ONCE}
      transition={{
        duration: MOTION_DURATIONS.base,
        delay,
        ease: CINEMA_EASE,
      }}
      className={className}
    >
      {children}
    </MotionTag>
  );
}
