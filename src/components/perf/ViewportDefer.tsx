"use client";

import * as React from "react";

interface ViewportDeferProps {
  children: React.ReactNode;
  minHeightClass?: string;
  rootMargin?: string;
  className?: string;
}

/**
 * Defers mounting heavy below-the-fold client widgets until the user scrolls
 * within `rootMargin`, slashing initial mobile JS hydration, TBT, and DOM size.
 */
export function ViewportDefer({
  children,
  minHeightClass = "min-h-[420px]",
  rootMargin = "350px",
  className,
}: ViewportDeferProps) {
  const ref = React.useRef<HTMLDivElement | null>(null);
  const [ready, setReady] = React.useState(false);

  React.useEffect(() => {
    if (ready) return;
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      const raf = window.requestAnimationFrame(() => setReady(true));
      return () => window.cancelAnimationFrame(raf);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setReady(true);
          observer.disconnect();
        }
      },
      { rootMargin }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [ready, rootMargin]);

  return (
    <div ref={ref} className={className ?? (!ready ? minHeightClass : undefined)}>
      {ready ? children : null}
    </div>
  );
}
