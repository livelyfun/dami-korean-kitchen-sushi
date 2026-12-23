export const DEFAULT_SITE_URL = "https://dami-bucharest.ro";

/**
 * Centralized canonical site URL resolver.
 * Set NEXT_PUBLIC_SITE_URL in production to update canonicals, Open Graph tags,
 * sitemap.xml, robots.txt, JSON-LD graphs, and OpenAPI server URLs in one place.
 */
export function getSiteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_SITE_URL).replace(
    /\/+$/,
    ""
  );
}

export function toAbsoluteUrl(pathOrUrl: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const base = getSiteUrl();
  const normalized = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
  return `${base}${normalized}`;
}
