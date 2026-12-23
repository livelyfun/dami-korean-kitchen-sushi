"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { m, useReducedMotion } from "framer-motion";
import { CINEMA_EASE } from "@/lib/motion";

/**
 * Ensures every route change (including browser Back/Forward) plays a subtle,
 * zero-CLS upward editorial reveal while keeping initial SSR load at 0ms delay.
 */
export function PageContentReveal({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const prefersReduced = useReducedMotion();
  const [navigatedOnce, setNavigatedOnce] = React.useState(false);

  React.useEffect(() => {
    const raf = window.requestAnimationFrame(() => setNavigatedOnce(true));
    return () => window.cancelAnimationFrame(raf);
  }, []);

  if (prefersReduced) {
    return <div>{children}</div>;
  }

  return (
    <m.div
      key={pathname}
      initial={navigatedOnce ? { opacity: 0.01, y: 12 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.44, ease: CINEMA_EASE }}
    >
      {children}
    </m.div>
  );
}
