"use client";

import * as React from "react";

interface EmberParticle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  size: number;
  hue: "gold" | "ember";
  alpha: number;
  phase: number;
}

function createGlowSprite(hue: "gold" | "ember"): HTMLCanvasElement {
  const sprite = document.createElement("canvas");
  sprite.width = 64;
  sprite.height = 64;
  const sctx = sprite.getContext("2d");
  if (!sctx) return sprite;

  const grad = sctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  if (hue === "gold") {
    grad.addColorStop(0, "rgba(245, 217, 147, 1)");
    grad.addColorStop(0.5, "rgba(232, 196, 118, 0.35)");
    grad.addColorStop(1, "rgba(232, 196, 118, 0)");
  } else {
    grad.addColorStop(0, "rgba(232, 112, 74, 1)");
    grad.addColorStop(0.5, "rgba(200, 62, 43, 0.32)");
    grad.addColorStop(1, "rgba(200, 62, 43, 0)");
  }
  sctx.fillStyle = grad;
  sctx.fillRect(0, 0, 64, 64);
  return sprite;
}

/**
 * Lightweight 3D-projected Hearth Ember & Lantern Bokeh canvas.
 * Pre-renders glow sprites once, caps DPR at 1, throttles to 30 FPS, and pauses
 * rAF completely when offscreen, tab-hidden, or reduced-motion is on.
 */
export function EmberAtmosphereCanvas({
  className = "",
  density = 28,
}: {
  className?: string;
  density?: number;
}) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const goldSprite = createGlowSprite("gold");
    const emberSprite = createGlowSprite("ember");

    let rafId = 0;
    let isRunning = false;
    let isInView = true;
    let isDocVisible = document.visibilityState === "visible";
    let width = 0;
    let height = 0;
    let pointerX = 0;
    let pointerY = 0;
    let lastFrame = 0;

    const particles: EmberParticle[] = Array.from({ length: density }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      z: 0.25 + Math.random() * 0.95,
      vx: (Math.random() - 0.5) * 0.00028,
      vy: -(0.00022 + Math.random() * 0.00062),
      size: i % 5 === 0 ? 18 + Math.random() * 28 : 1.2 + Math.random() * 2.8,
      hue: i % 3 === 0 ? "ember" : "gold",
      alpha: i % 5 === 0 ? 0.055 : 0.28 + Math.random() * 0.48,
      phase: Math.random() * Math.PI * 2,
    }));

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      // Cap DPR at 1 for ambient blurred embers
      canvas.width = Math.round(width);
      canvas.height = Math.round(height);
    };

    const draw = (time: number) => {
      if (!isRunning) return;
      if (time - lastFrame < 33) {
        rafId = window.requestAnimationFrame(draw);
        return;
      }
      lastFrame = time;

      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        p.x += p.vx + Math.sin(time * 0.0006 + p.phase) * 0.00012;
        p.y += p.vy;

        if (p.y < -0.1) {
          p.y = 1.1;
          p.x = Math.random();
        }
        if (p.x < -0.05) p.x = 1.05;
        if (p.x > 1.05) p.x = -0.05;

        const px = p.x * width + pointerX * (p.z - 0.5) * 34;
        const py = p.y * height + pointerY * (p.z - 0.5) * 24;
        const radius = p.size * p.z * 2.2;
        const twinkle = 0.72 + Math.sin(time * 0.0018 + p.phase) * 0.28;
        const a = p.alpha * twinkle;

        const sprite = p.hue === "gold" ? goldSprite : emberSprite;
        ctx.globalAlpha = a;
        ctx.drawImage(sprite, px - radius, py - radius, radius * 2, radius * 2);
      }
      ctx.globalAlpha = 1;

      rafId = window.requestAnimationFrame(draw);
    };

    const syncRunState = () => {
      const shouldRun = isInView && isDocVisible;
      if (shouldRun && !isRunning) {
        isRunning = true;
        lastFrame = 0;
        rafId = window.requestAnimationFrame(draw);
      } else if (!shouldRun && isRunning) {
        isRunning = false;
        window.cancelAnimationFrame(rafId);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointerX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      pointerY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    };

    const onVisibilityChange = () => {
      isDocVisible = document.visibilityState === "visible";
      syncRunState();
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isInView = entries.some((entry) => entry.isIntersecting);
        syncRunState();
      },
      { threshold: 0.05 }
    );

    const onContentVis = (ev: Event) => {
      const skipped = (ev as Event & { skipped?: boolean }).skipped;
      if (typeof skipped === "boolean") {
        isInView = !skipped;
        syncRunState();
      }
    };

    resize();
    observer.observe(canvas);
    canvas.addEventListener("contentvisibilityautostatechange", onContentVis);
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);
    syncRunState();

    return () => {
      isRunning = false;
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
      canvas.removeEventListener("contentvisibilityautostatechange", onContentVis);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [density]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none block h-full w-full ${className}`}
    />
  );
}
