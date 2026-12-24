const DEFAULT_CDN_ORIGIN = "https://d2ingrwsiy1sc2.cloudfront.net";

function getCdnOrigin(): string {
  const raw = process.env.NEXT_PUBLIC_AWS_MEDIA_CDN_URL?.trim();
  return (raw || DEFAULT_CDN_ORIGIN).replace(/\/+$/, "");
}

/**
 * Returns the full AWS CloudFront URL for an uploaded asset under `dami/`.
 */
export function cdnAsset(filename: string): string {
  return `${getCdnOrigin()}/dami/${filename.replace(/^\/+/, "")}`;
}

/**
 * Returns true when the URL is served from the AWS CloudFront media distribution.
 */
export function isCdnMediaUrl(url?: string | null): boolean {
  if (!url) return false;
  return (
    url.startsWith(`${getCdnOrigin()}/`) ||
    url.startsWith(`${DEFAULT_CDN_ORIGIN}/`)
  );
}

/**
 * Returns the media URL unchanged so Next.js `next/image` handles responsive
 * AVIF/WebP optimization across both local and CloudFront-backed assets.
 */
export function optimizeMediaUrl(
  url: string | null | undefined,
  _width?: number
): string {
  void _width;
  if (!url) return "";
  return url;
}
