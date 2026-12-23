/**
 * Returns true when the URL is a Cloudinary image delivery URL.
 */
export function isCloudinaryUrl(url?: string | null): boolean {
  return Boolean(
    url &&
      url.startsWith("https://res.cloudinary.com/") &&
      url.includes("/image/upload/")
  );
}

/**
 * Checks whether a single Cloudinary path segment is a transformation segment
 * (e.g. `f_auto,q_auto,dpr_auto` or `w_800`), never a version (`v1797612234`)
 * or folder name (`dami`).
 */
function isTransformSegment(seg: string): boolean {
  if (!seg || /^v\d+$/.test(seg)) return false;
  if (seg.includes(",")) return true;
  return /^(f|q|w|h|c|dpr)_/.test(seg);
}

/**
 * Custom Next.js Image loader that serves responsive AVIF/WebP straight from
 * Cloudinary's global CDN edge, avoiding `/_next/image` double-fetch and
 * server-side Sharp re-encoding.
 */
export function cloudinaryImageLoader({
  src,
  width,
  quality,
}: {
  src: string;
  width: number;
  quality?: number;
}): string {
  const marker = "/image/upload/";
  const idx = src.indexOf(marker);
  if (idx === -1) return src;

  const prefix = src.slice(0, idx + marker.length);
  const rest = src.slice(idx + marker.length);
  const segments = rest.split("/");
  const tail =
    segments.length > 1 && isTransformSegment(segments[0])
      ? segments.slice(1).join("/")
      : rest;

  const qParam = quality ? `q_${quality}` : "q_auto:good";
  return `${prefix}f_auto,${qParam},w_${width},c_limit/${tail}`;
}

/**
 * Rewrites Cloudinary URLs to include an explicit responsive width (`w_<px>,c_limit`)
 * so browsers never download oversized raw assets.
 */
export function optimizeMediaUrl(
  url: string | null | undefined,
  width: number
): string {
  if (!url) return "";
  if (isCloudinaryUrl(url)) {
    return cloudinaryImageLoader({ src: url, width });
  }
  return url;
}
