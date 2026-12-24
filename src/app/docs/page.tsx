import type { Metadata } from "next";
import Link from "next/link";
import { Code2, ExternalLink } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { StructuredData } from "@/components/StructuredData";
import { getSiteSettings } from "@/lib/queries";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Dami Korean Kitchen & Sushi API Documentation",
  description:
    "Public zero-auth REST API documentation for Dami Korean Kitchen & Sushi Bucharest: live menu JSON filtering, restaurant info, instant table reservations, OpenAPI 3.1.0, rate limits, versioning policy, and Markdown content negotiation.",
  alternates: { canonical: "/docs" },
};

const ENDPOINTS = [
  {
    method: "GET",
    path: "/api/menu",
    summary:
      "List active categories and dishes in RON. Supports category, dietary, spice, q, sort, page, and limit query parameters.",
    example: "curl -sS https://main.d2gsthvuqnukzi.amplifyapp.com/api/menu?category=korean-bbq",
  },
  {
    method: "GET",
    path: "/api/site",
    summary:
      "Fetch verified restaurant NAP, coordinates, hours, Google Maps rating (4.7 / 373 reviews), testimonials, and FAQs.",
    example: "curl -sS https://main.d2gsthvuqnukzi.amplifyapp.com/api/site",
  },
  {
    method: "POST",
    path: "/api/reservations",
    summary:
      "Create a zero-fee table reservation and receive an instant DAMI-XXXXXX confirmation code.",
    example:
      'curl -sS -X POST https://main.d2gsthvuqnukzi.amplifyapp.com/api/reservations -H "Content-Type: application/json" -d \'{"guestName":"Elena Popescu","guestEmail":"elena@example.com","guestPhone":"+40 770 123 456","partySize":4,"reservationDate":"2026-12-28","reservationTime":"19:30","seatingPreference":"Korean BBQ Table"}\'',
  },
  {
    method: "GET",
    path: "/api/reservations?code=DAMI-XXXXXX",
    summary: "Look up an existing reservation summary by confirmation code.",
    example:
      "curl -sS 'https://main.d2gsthvuqnukzi.amplifyapp.com/api/reservations?code=DAMI-A1B2C3'",
  },
  {
    method: "GET",
    path: "/api/health",
    summary:
      "Check API, AWS Aurora PostgreSQL, and AWS S3 + CloudFront readiness.",
    example: "curl -sS https://main.d2gsthvuqnukzi.amplifyapp.com/api/health",
  },
];

export default async function DocsPage() {
  const settings = await getSiteSettings();

  return (
    <PublicShell settings={settings}>
      <StructuredData
        settings={settings}
        breadcrumbs={[
          { name: "Home", url: "/" },
          { name: "API Documentation", url: "/docs" },
        ]}
        includeVideos={false}
      />

      <section className="cinema-stage border-b border-[#E8C476]/15 pt-32 pb-16 sm:pt-40 sm:pb-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#E8C476]/35 bg-[#E8C476]/10 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F5D993]">
            <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
            OpenAPI 3.1.0 · API Version 1.2 · Zero Auth
          </div>
          <h1 className="mt-4 font-serif text-4xl sm:text-5xl font-semibold text-[#F5F1E8]">
            Dami Korean Kitchen &amp; Sushi API Documentation
          </h1>
          <p className="aeo-speakable mt-4 max-w-2xl text-sm sm:text-base leading-relaxed text-[#D4D4D8]">
            Read-only menu discovery and instant table reservation endpoints designed
            for developers, concierges, and AI agents. All public endpoints require no
            API key and return typed JSON matching our OpenAPI specification.
          </p>
          <div className="mt-6 flex flex-wrap gap-3 text-xs">
            {[
              { href: "/openapi.json", label: "OpenAPI 3.1 Spec" },
              { href: "/.well-known/agent-card.json", label: "A2A Agent Card" },
              { href: "/llms.txt", label: "llms.txt" },
              { href: "/llms-full.txt", label: "llms-full.txt" },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E8C476]/35 bg-[#121218] px-4 py-1.5 font-semibold text-[#F5D993] hover:bg-[#E8C476] hover:text-[#070709] transition-colors"
              >
                {item.label}
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#070709] py-16 sm:py-24">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3 text-sm text-[#D4D4D8]">
            <div className="rounded-sm border border-white/10 bg-[#101016] p-5 space-y-2">
              <h2 className="font-semibold text-[#F5D993]">Authentication</h2>
              <p className="text-[#A1A1AA]">
                Public endpoints require <strong className="text-[#F5F1E8]">no authentication</strong>.
                Administrative CMS endpoints are private and protected by HttpOnly sessions.
              </p>
            </div>
            <div className="rounded-sm border border-white/10 bg-[#101016] p-5 space-y-2">
              <h2 className="font-semibold text-[#F5D993]">Versioning Policy</h2>
              <p className="text-[#A1A1AA]">
                Every API response returns <code>X-API-Version: 1.2</code>. Breaking
                changes move to a versioned path with 90 days of{" "}
                <code>Deprecation</code> and <code>Sunset</code> headers.
              </p>
            </div>
            <div className="rounded-sm border border-white/10 bg-[#101016] p-5 space-y-2">
              <h2 className="font-semibold text-[#F5D993]">Rate Limits &amp; Markdown</h2>
              <p className="text-[#A1A1AA]">
                Standard RFC headers (<code>RateLimit-Limit: 120</code>,{" "}
                <code>RateLimit-Remaining</code>, <code>RateLimit-Reset</code>) are sent
                on all API responses. Send <code>Accept: text/markdown</code> on any
                public page for Markdown output with <code>Vary: Accept</code>.
              </p>
            </div>
          </div>

          <div className="space-y-5">
            <h2 className="font-serif text-3xl font-semibold text-[#F5F1E8]">
              Public Endpoints
            </h2>
            {ENDPOINTS.map((ep) => (
              <div
                key={`${ep.method}-${ep.path}`}
                className="rounded-sm border border-[#E8C476]/20 bg-[#101016] p-6 space-y-3"
              >
                <div className="flex flex-wrap items-center gap-3">
                  <span className="rounded bg-[#E8C476] px-2.5 py-0.5 text-[11px] font-bold text-[#070709]">
                    {ep.method}
                  </span>
                  <code className="text-sm font-semibold text-[#F5F1E8]">
                    {ep.path}
                  </code>
                </div>
                <p className="text-sm text-[#A1A1AA]">{ep.summary}</p>
                <pre className="overflow-x-auto rounded bg-[#070709] p-3 text-xs text-[#F5D993]">
                  <code>{ep.example}</code>
                </pre>
              </div>
            ))}
          </div>

          <p className="text-xs text-[#A1A1AA]">
            Questions or integration support? Visit{" "}
            <Link href="/contact" className="text-[#F5D993] underline">
              /contact
            </Link>{" "}
            or email{" "}
            <a href={`mailto:${settings.email}`} className="text-[#F5D993] underline">
              {settings.email}
            </a>
            .
          </p>
        </div>
      </section>
    </PublicShell>
  );
}
