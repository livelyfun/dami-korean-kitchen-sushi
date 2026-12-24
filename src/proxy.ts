import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getEffectiveAdminPath, normalizeAdminPath } from "@/lib/admin-config";
import {
  getMarkdown404,
  getMarkdownForPath,
  prefersMarkdown,
} from "@/lib/agent-markdown";

const PUBLIC_EXACT_PATHS = new Set([
  "/",
  "/menu",
  "/reservations",
  "/korean-bbq-bucharest",
  "/sushi-bar-dorobanti",
  "/lunch-special",
  "/korean-dining-guide",
  "/blog",
  "/about",
  "/contact",
  "/privacy",
  "/docs",
]);

function markdownResponse(body: string, status: number): NextResponse {
  return new NextResponse(body, {
    status,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      Vary: "Accept",
      "Cache-Control":
        status === 200
          ? "public, max-age=300, stale-while-revalidate=3600"
          : "no-store",
    },
  });
}

export async function proxy(request: NextRequest) {
  const cleanedHeaders = new Headers(request.headers);
  // Strip any external attempts to spoof internal CMS routing headers
  cleanedHeaders.delete("x-dami-admin-base");
  cleanedHeaders.delete("x-cms-internal");

  const rawPathname = request.nextUrl.pathname;
  const pathname = normalizeAdminPath(rawPathname);
  const wantsMarkdown = prefersMarkdown(request.headers.get("accept"));

  // 1. Unconditionally block direct external requests to /cms-internal
  if (pathname === "/cms-internal" || pathname.startsWith("/cms-internal/")) {
    return new NextResponse("Not Found", {
      status: 404,
      headers: { "x-robots-tag": "noindex, nofollow" },
    });
  }

  // 2. Fast-path allowlist for public routes -> zero DB latency + Markdown negotiation
  if (PUBLIC_EXACT_PATHS.has(pathname) || pathname.startsWith("/blog/")) {
    if (wantsMarkdown) {
      const md = getMarkdownForPath(pathname);
      if (md) return markdownResponse(md, 200);
      return markdownResponse(getMarkdown404(pathname), 404);
    }
    const res = NextResponse.next({
      request: { headers: cleanedHeaders },
    });
    res.headers.set("Vary", "Accept");
    return res;
  }

  // 3. Fast-path agent-friendly Markdown 404 for unknown routes (skips admin DB probe)
  if (wantsMarkdown) {
    return markdownResponse(getMarkdown404(pathname), 404);
  }

  // 4. Direct DB lookup for non-public candidate paths (zero stale cache race)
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

  // 5. Explicitly 404 /admin if configuredAdminPath was moved elsewhere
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
