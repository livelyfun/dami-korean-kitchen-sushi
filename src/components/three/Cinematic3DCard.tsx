"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface Cinematic3DCardProps extends React.HTMLAttributes<HTMLDivElement> {
  maxTilt?: number;
  children: React.ReactNode;
}

/**
 * GPU-composited 3D perspective tilt card with cursor-tracked specular gold sheen.
 * Automatically disables tilt on touch devices and prefers-reduced-motion.
 */
export function Cinematic3DCard({
  maxTilt = 6.5,
  className,
  children,
  ...props
}: Cinematic3DCardProps) {
  const ref = React.useRef<HTMLDivElement | null>(null);
  const frameRef = React.useRef<number>(0);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const el = ref.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / Math.max(1, rect.width);
    const py = (e.clientY - rect.top) / Math.max(1, rect.height);
    const rotY = (px - 0.5) * maxTilt * 2;
    const rotX = (0.5 - py) * maxTilt * 2;

    if (frameRef.current) window.cancelAnimationFrame(frameRef.current);
    frameRef.current = window.requestAnimationFrame(() => {
      el.style.transform = `perspective(1050px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translate3d(0, -2px, 0)`;
      el.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
      el.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
    });
  };

  const handlePointerLeave = () => {
    const el = ref.current;
    if (!el) return;
    if (frameRef.current) window.cancelAnimationFrame(frameRef.current);
    el.style.transform = "perspective(1050px) rotateX(0deg) rotateY(0deg) translate3d(0, 0, 0)";
  };

  React.useEffect(() => {
    return () => {
      if (frameRef.current) window.cancelAnimationFrame(frameRef.current);
    };
  }, []);

  return (
    <div
      ref={ref}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={cn("tilt-card-3d relative", className)}
      {...props}
    >
      <div aria-hidden="true" className="tilt-card-sheen" />
      {children}
    </div>
  );
}
