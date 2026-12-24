"use client";

import * as React from "react";

/**
 * Lightweight native replacement for framer-motion's useReducedMotion hook.
 * Subscribes to `(prefers-reduced-motion: reduce)` with zero external deps.
 */
export function useReducedMotion(): boolean {
  const [prefersReduced, setPrefersReduced] = React.useState(false);

  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setPrefersReduced(mq.matches);
    const raf = window.requestAnimationFrame(sync);
    mq.addEventListener("change", sync);
    return () => {
      window.cancelAnimationFrame(raf);
      mq.removeEventListener("change", sync);
    };
  }, []);

  return prefersReduced;
}
