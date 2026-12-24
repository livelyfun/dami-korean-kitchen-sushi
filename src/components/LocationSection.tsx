"use client";

import * as React from "react";
import Image from "next/image";
import {
  Clock,
  ExternalLink,
  Film,
  Images,
  MapPin,
  Navigation,
  Phone,
} from "lucide-react";
import { LazyVideo } from "@/components/media/LazyVideo";
import { CinemaReveal } from "@/components/motion/CinemaReveal";
import Link from "next/link";
import { SocialLinks } from "@/components/SocialLinks";
import { getVerifiedVideoUrl } from "@/lib/motion";
import { cdnAsset } from "@/lib/media";
import type { SiteSettings } from "@/lib/types";

interface LocationSectionProps {
  settings: SiteSettings;
}

const MAPS_GALLERY = [
  {
    src: cdnAsset("maps-interior.jpg"),
    alt: "Inside Dami Korean Kitchen & Sushi dining room on Strada Grigore Alexandrescu 106A",
    caption: "Dorobanți Dining Room",
  },
  {
    src: cdnAsset("maps-table-spread.jpg"),
    alt: "Kimchi Jjigae, Kimchi Bokkeumbap, and traditional Korean banchan served at Dami",
    caption: "Stews & Banchan",
  },
  {
    src: cdnAsset("maps-pin-street.png"),
    alt: "Google Maps pin for Dami at Strada Grigore Alexandrescu 106A, Bucharest",
    caption: "Grigore Alexandrescu 106A",
  },
];

export function LocationSection({ settings }: LocationSectionProps) {
  const verifiedTourVideo = getVerifiedVideoUrl(
    settings.videoUrls?.locationMapTour
  );
  const [activeView, setActiveView] = React.useState<
    "map" | "gallery" | "tour"
  >("map");
  const [mapActivated, setMapActivated] = React.useState(false);
  const mapEmbedSrc = `https://maps.google.com/maps?q=${settings.coordinates.lat},${settings.coordinates.lng}&z=17&output=embed`;

  return (
    <section
      id="location"
      aria-labelledby="location-heading"
      className="cinema-defer border-t border-[#E8C476]/14 bg-[#0B0B10] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          {/* Left NAP & Transit Column */}
          <CinemaReveal className="lg:col-span-5 space-y-6">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#E8C476]">
                Visit Us in Bucharest
              </p>
              <h2
                id="location-heading"
                className="mt-2 font-serif text-3xl sm:text-5xl font-semibold tracking-tight text-[#F5F1E8]"
              >
                Dorobanți · Piața Victoriei
              </h2>
              <p className="aeo-speakable mt-2 text-sm text-[#A1A1AA]">
                Located at Strada Grigore Alexandrescu 106A, Sector 1 — six minutes on
                foot from Piața Victoriei Metro (M1 / M2) and steps from Calea
                Dorobanți.
              </p>
            </div>

            <div className="space-y-5 rounded-sm border border-[#E8C476]/20 bg-[#111117] p-6">
              <div className="flex items-start gap-3.5">
                <MapPin
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#E8C476]"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-sm font-semibold text-[#F5F1E8]">Address</p>
                  <p className="mt-0.5 text-sm text-[#A1A1AA]">
                    {settings.address}
                    <br />
                    {settings.neighborhood}, {settings.postalCode} {settings.city},{" "}
                    {settings.country}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 border-t border-white/8 pt-4">
                <Navigation
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#E8C476]"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-sm font-semibold text-[#F5F1E8]">
                    Metro &amp; Landmarks
                  </p>
                  <ul className="mt-1 space-y-1 text-xs text-[#A1A1AA]">
                    <li>• Piața Victoriei Metro (M1/M2): 6 min walk (480 m)</li>
                    <li>• Piața Romană Metro (M2) &amp; ASE: 9 min walk (720 m)</li>
                    <li>• Calea Dorobanți &amp; Victoria Tower: 4–6 min walk</li>
                  </ul>
                </div>
              </div>

              <div className="flex items-start gap-3.5 border-t border-white/8 pt-4">
                <Clock
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#E8C476]"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-sm font-semibold text-[#F5F1E8]">
                    Opening Hours
                  </p>
                  <p className="mt-0.5 text-sm text-[#A1A1AA]">
                    {settings.hoursWeekday}
                  </p>
                  <p className="text-sm text-[#A1A1AA]">{settings.hoursSunday}</p>
                  <p className="mt-1 text-xs font-medium text-[#E8C476]">
                    Lunch Special served Mon – Fri, 12:00 – 16:00
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 border-t border-white/8 pt-4">
                <Phone
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#E8C476]"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-sm font-semibold text-[#F5F1E8]">
                    Phone &amp; Takeaway
                  </p>
                  <a
                    href={settings.phoneHref}
                    className="mt-0.5 inline-block text-sm font-semibold text-[#F5D993] hover:underline tabular-nums"
                  >
                    {settings.phone}
                  </a>
                </div>
              </div>

              {(settings.socialLinks?.facebook || settings.socialLinks?.instagram) && (
                <div className="border-t border-white/8 pt-4">
                  <p className="mb-2.5 text-sm font-semibold text-[#F5F1E8]">
                    Follow Us
                  </p>
                  <SocialLinks socialLinks={settings.socialLinks} variant="pill" />
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-3">
              <a
                href={settings.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-2 rounded-full bg-gradient-to-r from-[#E8C476] to-[#D4A752] px-6 text-xs font-bold uppercase tracking-[0.14em] text-[#070709] hover:from-[#F5D993] hover:to-[#E8C476] transition-all"
              >
                Open in Google Maps
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <Link
                href="/reservations"
                className="inline-flex h-11 items-center justify-center rounded-full border border-white/20 px-6 text-xs font-semibold uppercase tracking-[0.14em] text-[#F5F1E8] hover:border-[#E8C476] hover:text-[#F5D993] transition-colors"
              >
                Reserve a Table
              </Link>
            </div>
          </CinemaReveal>

          {/* Right Interactive Map + Authentic Inside Dami Gallery (or genuine filmed tour) */}
          <CinemaReveal delay={0.08} className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div
                className="inline-flex rounded-full border border-white/12 bg-[#121218] p-1"
                role="tablist"
                aria-label="Location view switcher"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeView === "map"}
                  onClick={() => setActiveView("map")}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    activeView === "map"
                      ? "bg-[#E8C476] text-[#070709]"
                      : "text-[#A1A1AA] hover:text-[#F5F1E8]"
                  }`}
                >
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  Interactive Google Map
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeView === "gallery"}
                  onClick={() => setActiveView("gallery")}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    activeView === "gallery"
                      ? "bg-[#E8C476] text-[#070709]"
                      : "text-[#A1A1AA] hover:text-[#F5F1E8]"
                  }`}
                >
                  <Images className="h-3.5 w-3.5" aria-hidden="true" />
                  Inside Dami
                </button>
                {verifiedTourVideo && (
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeView === "tour"}
                    onClick={() => setActiveView("tour")}
                    className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      activeView === "tour"
                        ? "bg-[#E8C476] text-[#070709]"
                        : "text-[#A1A1AA] hover:text-[#F5F1E8]"
                    }`}
                  >
                    <Film className="h-3.5 w-3.5" aria-hidden="true" />
                    Arrival Film
                  </button>
                )}
              </div>
              <span className="text-xs text-[#A1A1AA] tabular-nums">
                4.7★ Google Maps · Dorobanți
              </span>
            </div>

            {activeView === "tour" && verifiedTourVideo ? (
              <LazyVideo
                src={verifiedTourVideo}
                poster={cdnAsset("poster-location.jpg")}
                posterAlt="Dami Bucharest arrival film showing Strada Grigore Alexandrescu 106A, Dorobanți"
                ariaLabel="Dami Bucharest arrival film"
                eyebrow="Play Arrival Film"
              />
            ) : activeView === "gallery" ? (
              <div className="relative aspect-video w-full overflow-hidden rounded-sm border border-[#E8C476]/22 bg-[#0A0A0E] shadow-[0_24px_60px_-24px_rgba(0,0,0,0.85)]">
                <Image
                  src={cdnAsset("maps-interior.jpg")}
                  alt="Authentic interior of Dami Korean Kitchen & Sushi in Dorobanți, Bucharest"
                  fill
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  loading="lazy"
                  className="object-cover brightness-[0.9] contrast-[1.06]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#070709]/80 via-transparent to-transparent"
                />
                <p className="absolute bottom-4 left-5 font-serif text-xl font-medium text-[#F5F1E8]">
                  Dami Dining Room · Strada Grigore Alexandrescu 106A
                </p>
              </div>
            ) : (
              <div className="relative aspect-video w-full overflow-hidden rounded-sm border border-[#E8C476]/20 bg-[#0A0A0E] shadow-[0_24px_60px_-24px_rgba(0,0,0,0.85)]">
                {mapActivated ? (
                  <iframe
                    title="Dami Korean Kitchen & Sushi on Google Maps — Strada Grigore Alexandrescu 106A, Bucharest"
                    src={mapEmbedSrc}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    className="h-full w-full border-0"
                  />
                ) : (
                  <>
                    <Image
                      src={cdnAsset("maps-pin-street.png")}
                      alt="Map preview showing Dami Korean Kitchen & Sushi at Strada Grigore Alexandrescu 106A, Bucharest"
                      fill
                      quality={75}
                      sizes="(max-width: 1024px) 100vw, 58vw"
                      loading="lazy"
                      className="object-cover brightness-[0.82] contrast-[1.06]"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#070709]/88 via-[#070709]/38 to-[#070709]/25"
                    />
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 text-center">
                      <span className="inline-flex items-center gap-2 rounded-full border border-[#E8C476]/40 bg-[#070709]/82 px-3.5 py-1.5 text-[11px] font-medium text-[#F5D993] backdrop-blur-md">
                        <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                        Strada Grigore Alexandrescu 106A · 44.4519° N, 26.0982° E
                      </span>
                      <button
                        type="button"
                        onClick={() => setMapActivated(true)}
                        className="inline-flex h-11 items-center gap-2 rounded-full bg-gradient-to-r from-[#E8C476] to-[#D4A752] px-6 text-xs font-bold uppercase tracking-[0.14em] text-[#070709] shadow-[0_12px_34px_rgba(0,0,0,0.6)] transition-transform hover:scale-[1.03] hover:from-[#F5D993] hover:to-[#E8C476] cursor-pointer"
                      >
                        <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
                        Load Interactive Google Map
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Authentic Google Maps Visual Strip */}
            <div className="grid grid-cols-3 gap-3">
              {MAPS_GALLERY.map((item) => (
                <div
                  key={item.src}
                  className="group overflow-hidden rounded-sm border border-white/10 bg-[#111117]"
                >
                  <div className="relative aspect-video overflow-hidden">
                    <Image
                      src={item.src}
                      alt={item.alt}
                      fill
                      sizes="(max-width: 1024px) 33vw, 220px"
                      loading="lazy"
                      className="object-cover transition-transform duration-500 group-hover:scale-108 brightness-[0.94] contrast-[1.04]"
                    />
                  </div>
                  <p className="px-2.5 py-2 text-[11px] font-medium text-[#D4D4D8] truncate">
                    {item.caption}
                  </p>
                </div>
              ))}
            </div>
          </CinemaReveal>
        </div>
      </div>
    </section>
  );
}
