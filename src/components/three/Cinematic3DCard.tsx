"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface Cinematic3DCardProps extends React.HTMLAttributes<HTMLDivElement> {
  maxTilt?: number;
  children: React.ReactNode;
}

/**
 * GPU-composited 3D perspective tilt card with cursor-tracked specular gold sheen.
 * Caches reduced-motion preference and element bounding rect on pointerenter to
 * eliminate per-move layout thrashing and improve INP.
 */
export function Cinematic3DCard({
  maxTilt = 6.5,
  className,
  children,
  ...props
}: Cinematic3DCardProps) {
  const ref = React.useRef<HTMLDivElement | null>(null);
  const frameRef = React.useRef<number>(0);
  const rectRef = React.useRef<DOMRect | null>(null);
  const reducedRef = React.useRef(false);

  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedRef.current = mq.matches;
    const onChange = (e: MediaQueryListEvent) => {
      reducedRef.current = e.matches;
    };
    mq.addEventListener("change", onChange);
    return () => {
      mq.removeEventListener("change", onChange);
      if (frameRef.current) window.cancelAnimationFrame(frameRef.current);
    };
  }, []);

  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || reducedRef.current) return;
    if (ref.current) {
      rectRef.current = ref.current.getBoundingClientRect();
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || reducedRef.current) return;
    const el = ref.current;
    const rect = rectRef.current;
    if (!el || !rect) return;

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
    rectRef.current = null;
    const el = ref.current;
    if (!el) return;
    if (frameRef.current) window.cancelAnimationFrame(frameRef.current);
    el.style.transform =
      "perspective(1050px) rotateX(0deg) rotateY(0deg) translate3d(0, 0, 0)";
  };

  return (
    <div
      ref={ref}
      onPointerEnter={handlePointerEnter}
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
