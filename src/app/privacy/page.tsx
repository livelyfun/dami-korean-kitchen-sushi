import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { StructuredData } from "@/components/StructuredData";
import { getSiteSettings } from "@/lib/queries";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Privacy Policy — GDPR & Data Protection",
  description:
    "How Dami Korean Kitchen & Sushi in Bucharest handles reservation details, essential session cookies, security, and GDPR guest rights.",
  alternates: { canonical: "/privacy" },
};

export default async function PrivacyPage() {
  const settings = await getSiteSettings();

  return (
    <PublicShell settings={settings}>
      <StructuredData
        settings={settings}
        breadcrumbs={[
          { name: "Home", url: "/" },
          { name: "Privacy Policy", url: "/privacy" },
        ]}
        includeVideos={false}
      />

      <section className="cinema-stage border-b border-[#E8C476]/15 pt-32 pb-16 sm:pt-40 sm:pb-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#E8C476]/35 bg-[#E8C476]/10 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F5D993]">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            GDPR Compliant · Bucharest, EU
          </div>
          <h1 className="mt-4 font-serif text-4xl sm:text-5xl font-semibold text-[#F5F1E8]">
            Privacy Policy
          </h1>
          <p className="mt-4 text-sm text-[#A1A1AA]">
            Last updated: December 24, 2026
          </p>
        </div>
      </section>

      <section className="bg-[#070709] py-16 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-8 text-sm sm:text-base leading-relaxed text-[#D4D4D8]">
          <div className="space-y-3">
            <h2 className="font-serif text-2xl font-semibold text-[#F5F1E8]">
              1. Who We Are
            </h2>
            <p>
              Dami Korean Kitchen &amp; Sushi operates from {settings.address},{" "}
              {settings.neighborhood}, {settings.postalCode} {settings.city},{" "}
              {settings.country}. This policy explains how we collect and protect
              personal information when you visit our website or book a table online.
            </p>
          </div>

          <div className="space-y-3">
            <h2 className="font-serif text-2xl font-semibold text-[#F5F1E8]">
              2. Information We Collect
            </h2>
            <p>
              When you submit a reservation on{" "}
              <Link href="/reservations" className="text-[#F5D993] underline">
                /reservations
              </Link>
              , we store your name, email address, phone number, party size, preferred
              date/time, seating area, and any optional allergy or occasion notes. This
              data is used solely to confirm, prepare, and manage your dining visit.
            </p>
          </div>

          <div className="space-y-3">
            <h2 className="font-serif text-2xl font-semibold text-[#F5F1E8]">
              3. Cookies &amp; Tracking
            </h2>
            <p>
              Public visitors are not tracked with third-party advertising cookies or
              cross-site behavioral profiling. Only an essential, encrypted{" "}
              <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs">HttpOnly</code>{" "}
              session cookie is used when authorized restaurant staff sign in to manage
              menus and reservations inside the administrative studio.
            </p>
          </div>

          <div className="space-y-3">
            <h2 className="font-serif text-2xl font-semibold text-[#F5F1E8]">
              4. Storage &amp; Security
            </h2>
            <p>
              Website traffic is encrypted with HTTPS and HSTS. Reservation records and
              media assets are hosted on encrypted AWS Aurora PostgreSQL and private
              AWS S3 storage served via AWS CloudFront in the Asia Pacific (Mumbai)
              region. Access to administrative data is protected by rate limiting,
              strict origin checks, and hashed credentials.
            </p>
          </div>

          <div className="space-y-3">
            <h2 className="font-serif text-2xl font-semibold text-[#F5F1E8]">
              5. Your GDPR Rights
            </h2>
            <p>
              Under the EU General Data Protection Regulation (GDPR), you may request
              access to, correction of, or deletion of your reservation information at
              any time by contacting{" "}
              <a href={`mailto:${settings.email}`} className="text-[#F5D993] underline">
                {settings.email}
              </a>{" "}
              or calling{" "}
              <a href={settings.phoneHref} className="text-[#F5D993] underline tabular-nums">
                {settings.phone}
              </a>
              .
            </p>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
