import type { Metadata } from "next";
import Link from "next/link";
import { Clock, ExternalLink, Mail, MapPin, Navigation, Phone } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { StructuredData } from "@/components/StructuredData";
import { SocialLinks } from "@/components/SocialLinks";
import { SmartImage } from "@/components/media/SmartImage";
import { cdnAsset } from "@/lib/media";
import { getSiteSettings } from "@/lib/queries";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Contact, Hours & Directions — Dorobanți, Bucharest",
  description:
    "Visit or contact Dami Korean Kitchen & Sushi at Strada Grigore Alexandrescu 106A, Sector 1, Bucharest. Call +40 770 282 015, view opening hours, Piața Victoriei Metro directions, WhatsApp, and social links.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const settings = await getSiteSettings();
  const waDigits = settings.phone.replace(/\D/g, "") || "40770282015";

  return (
    <PublicShell settings={settings}>
      <StructuredData
        settings={settings}
        breadcrumbs={[
          { name: "Home", url: "/" },
          { name: "Contact", url: "/contact" },
        ]}
        includeVideos={false}
      />

      <section className="relative overflow-hidden border-b border-[#E8C476]/15 pt-32 pb-16 sm:pt-40 sm:pb-20">
        <SmartImage
          src={cdnAsset("maps-table-spread.jpg")}
          alt="Dami Korean Kitchen & Sushi table spread in Dorobanți, Bucharest"
          fill
          priority
          fetchPriority="high"
          sizes="100vw"
          className="object-cover opacity-38"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#070709] via-[#070709]/84 to-[#070709]/58"
        />
        <div className="relative z-10 mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <p
            lang="ko"
            className="font-[family-name:var(--font-noto-serif-kr)] text-xs tracking-[0.26em] text-[#E8C476]"
          >
            오시는 길 · CONTACT
          </p>
          <h1 className="mt-3 font-serif text-4xl sm:text-6xl font-semibold leading-[1.06] text-[#F5F1E8]">
            Visit or Contact Dami in Bucharest
          </h1>
          <p className="aeo-speakable mt-5 max-w-2xl text-sm sm:text-base leading-relaxed text-[#D4D4D8]">
            Find us at {settings.address}, {settings.neighborhood} — a 6-minute walk
            from Piața Victoriei Metro (M1/M2). Call, message on WhatsApp, or book
            your table online in seconds.
          </p>
        </div>
      </section>

      <section className="bg-[#070709] py-16 sm:py-24">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-sm border border-[#E8C476]/22 bg-[#101016] p-7 space-y-5 text-sm text-[#D4D4D8]">
            <h2 className="font-serif text-3xl font-semibold text-[#F5F1E8]">
              Direct Contact
            </h2>
            <p className="flex items-start gap-3">
              <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#E8C476]" aria-hidden="true" />
              <span>
                <strong className="block text-[#F5F1E8]">Phone &amp; Takeaway</strong>
                <a href={settings.phoneHref} className="hover:text-[#F5D993] tabular-nums">
                  {settings.phone}
                </a>
              </span>
            </p>
            <p className="flex items-start gap-3">
              <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#E8C476]" aria-hidden="true" />
              <span>
                <strong className="block text-[#F5F1E8]">Email</strong>
                <a href={`mailto:${settings.email}`} className="hover:text-[#F5D993]">
                  {settings.email}
                </a>
              </span>
            </p>
            <p className="flex items-start gap-3">
              <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#E8C476]" aria-hidden="true" />
              <span>
                <strong className="block text-[#F5F1E8]">Opening Hours</strong>
                {settings.hoursWeekday}
                <br />
                {settings.hoursSunday}
                <br />
                <span className="text-xs text-[#E8C476]">
                  Weekday Lunch Specials: Mon – Fri, 12:00 – 16:00
                </span>
              </span>
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href={`https://wa.me/${waDigits}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center rounded-full bg-[#25D366] px-5 text-xs font-bold text-[#070709] hover:bg-[#20BD5A]"
              >
                Chat on WhatsApp
              </a>
              <Link
                href="/reservations"
                className="inline-flex h-10 items-center rounded-full bg-gradient-to-r from-[#E8C476] to-[#D4A752] px-5 text-xs font-bold uppercase tracking-[0.12em] text-[#070709]"
              >
                Reserve Online
              </Link>
            </div>
          </div>

          <div className="rounded-sm border border-[#E8C476]/22 bg-[#101016] p-7 space-y-5 text-sm text-[#D4D4D8]">
            <h2 className="font-serif text-3xl font-semibold text-[#F5F1E8]">
              Location &amp; Transit
            </h2>
            <p className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#E8C476]" aria-hidden="true" />
              <span>
                <strong className="block text-[#F5F1E8]">Address</strong>
                {settings.address}
                <br />
                {settings.neighborhood}, {settings.postalCode} {settings.city},{" "}
                {settings.country}
              </span>
            </p>
            <p className="flex items-start gap-3">
              <Navigation className="mt-0.5 h-5 w-5 shrink-0 text-[#E8C476]" aria-hidden="true" />
              <span>
                <strong className="block text-[#F5F1E8]">Nearby Metro &amp; Landmarks</strong>
                Piața Victoriei Metro (M1/M2): 6 min walk (480 m)
                <br />
                Piața Romană Metro (M2): 9 min walk (720 m)
                <br />
                Calea Dorobanți: 4 min walk
              </span>
            </p>
            <a
              href={settings.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F5D993] hover:underline"
            >
              Open in Google Maps
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <div className="border-t border-white/10 pt-4">
              <p className="mb-3 text-xs uppercase tracking-[0.18em] text-[#A1A1AA]">
                Follow Dami
              </p>
              <SocialLinks socialLinks={settings.socialLinks} variant="pill" />
            </div>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
