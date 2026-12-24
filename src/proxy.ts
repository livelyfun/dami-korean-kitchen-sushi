import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getEffectiveAdminPath, normalizeAdminPath } from "@/lib/admin-config";

const PUBLIC_EXACT_PATHS = new Set([
  "/",
  "/menu",
  "/reservations",
  "/korean-bbq-bucharest",
  "/sushi-bar-dorobanti",
  "/lunch-special",
  "/korean-dining-guide",
  "/blog",
]);

export async function proxy(request: NextRequest) {
  const cleanedHeaders = new Headers(request.headers);
  // Strip any external attempts to spoof internal CMS routing headers
  cleanedHeaders.delete("x-dami-admin-base");
  cleanedHeaders.delete("x-cms-internal");

  const rawPathname = request.nextUrl.pathname;
  const pathname = normalizeAdminPath(rawPathname);

  // 1. Unconditionally block direct external requests to /cms-internal
  if (pathname === "/cms-internal" || pathname.startsWith("/cms-internal/")) {
    return new NextResponse("Not Found", {
      status: 404,
      headers: { "x-robots-tag": "noindex, nofollow" },
    });
  }

  // 2. Fast-path allowlist for public routes -> zero DB latency
  if (PUBLIC_EXACT_PATHS.has(pathname) || pathname.startsWith("/blog/")) {
    return NextResponse.next({
      request: { headers: cleanedHeaders },
    });
  }

  // 3. Direct DB lookup for non-public candidate paths (zero stale cache race)
  const configuredAdminPath = await getEffectiveAdminPath();

  if (
    pathname === configuredAdminPath ||
    pathname.startsWith(`${configuredAdminPath}/`)
  ) {
    const suffix = pathname.slice(configuredAdminPath.length);
    const targetUrl = new URL(
      `/cms-internal${suffix}${request.nextUrl.search}`,
      request.url
    );

    cleanedHeaders.set("x-cms-internal", "1");
    cleanedHeaders.set("x-dami-admin-base", configuredAdminPath);

    const res = NextResponse.rewrite(targetUrl, {
      request: { headers: cleanedHeaders },
    });
    res.headers.set("x-robots-tag", "noindex, nofollow");
    return res;
  }

  // 4. Explicitly 404 /admin if configuredAdminPath was moved elsewhere
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    return new NextResponse("Not Found", {
      status: 404,
      headers: { "x-robots-tag": "noindex, nofollow" },
    });
  }

  return NextResponse.next({
    request: { headers: cleanedHeaders },
  });
}

export const config = {
  matcher: [
    "/((?!api(?:/|$)|_next/static(?:/|$)|_next/image(?:/|$)|images(?:/|$)|videos(?:/|$)|data(?:/|$)|fonts(?:/|$)|\\.well-known(?:/|$)|favicon\\.ico$|icon\\.svg$|robots\\.txt$|sitemap\\.xml$|llms\\.txt$|llms-full\\.txt$|openapi\\.json$).*)",
  ],
};
