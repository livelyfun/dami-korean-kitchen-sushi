/**
 * Unified editorial motion language and synthetic-video guard for Dami.
 * Ensures consistent easing, timing, and viewport thresholds across all routes.
 */

export const CINEMA_EASE = [0.22, 1, 0.36, 1] as const;
export const VEIL_EASE = [0.76, 0, 0.24, 1] as const;

export const MOTION_DURATIONS = {
  fast: 0.28,
  base: 0.52,
  slow: 0.78,
  crossfade: 1.1,
} as const;

export const VIEWPORT_ONCE = {
  once: true,
  amount: 0.16,
} as const;

/**
 * Audited synthetic slideshow MP4 paths produced by `scripts/generate-map-videos.ts`
 * using ffmpeg `zoompan` over static photos / Google Maps UI screenshots with burned-in text.
 * Excluded from public playback until genuine filmed footage is uploaded via CMS.
 */
const SYNTHETIC_VIDEO_PATTERNS = [
  "/videos/dami-hero-cinematic.mp4",
  "/videos/dami-signature-craft.mp4",
  "/videos/dami-location-map-tour.mp4",
];

export function isSyntheticSlideshowVideo(url?: string | null): boolean {
  if (!url) return false;
  const normalized = url.trim().toLowerCase();
  return SYNTHETIC_VIDEO_PATTERNS.some((p) => normalized.includes(p));
}

export function getVerifiedVideoUrl(url?: string | null): string | null {
  if (!url || !url.trim()) return null;
  if (isSyntheticSlideshowVideo(url)) return null;
  return url.trim();
}

export function getWebmVariant(url: string): string | null {
  if (!/\.mp4(\?.*)?$/i.test(url)) return null;
  // Only return a WebM sibling when hosted on Cloudinary auto-transcoding
  if (url.startsWith("https://res.cloudinary.com/") && url.includes("/video/upload/")) {
    return url.replace(/\.mp4(\?.*)?$/i, ".webm$1");
  }
  return null;
}
