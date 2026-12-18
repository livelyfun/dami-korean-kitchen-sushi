import Link from "next/link";
import { Clock, ExternalLink, MapPin, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { SiteSettings } from "@/lib/types";

interface LocationSectionProps {
  settings: SiteSettings;
}

export function LocationSection({ settings }: LocationSectionProps) {
  const mapEmbedSrc = `https://maps.google.com/maps?q=${settings.coordinates.lat},${settings.coordinates.lng}&z=17&output=embed`;

  return (
    <section
      id="location"
      aria-labelledby="location-heading"
      className="bg-[#FAF8F4] py-20 sm:py-24 border-b border-[#E5E2DC]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#8E6B23]">
                Visit Us in Bucharest
              </p>
              <h2
                id="location-heading"
                className="mt-2 font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#141416]"
              >
                Dorobanți · Piața Victoriei
              </h2>
            </div>

            <div className="space-y-5 rounded-sm border border-[#E5E2DC] bg-white p-6">
              <div className="flex items-start gap-3.5">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#9A742B]" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-[#141416]">Address</p>
                  <p className="mt-0.5 text-sm text-[#52525B]">
                    {settings.address}
                    <br />
                    {settings.neighborhood}, {settings.postalCode} {settings.city},{" "}
                    {settings.country}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 border-t border-[#F0EDE6] pt-4">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#9A742B]" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-[#141416]">Opening Hours</p>
                  <p className="mt-0.5 text-sm text-[#52525B]">{settings.hoursWeekday}</p>
                  <p className="text-sm text-[#52525B]">{settings.hoursSunday}</p>
                  <p className="mt-1 text-xs font-medium text-[#8E6B23]">
                    Lunch Special served Mon – Fri, 12:00 – 16:00
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 border-t border-[#F0EDE6] pt-4">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#9A742B]" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-[#141416]">Phone &amp; Takeaway</p>
                  <a
                    href={settings.phoneHref}
                    className="mt-0.5 inline-block text-sm font-semibold text-[#141416] hover:text-[#9A742B] tabular-nums"
                  >
                    {settings.phone}
                  </a>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <a
                href={settings.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button variant="default" size="lg">
                  Open in Google Maps
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </Button>
              </a>
              <Link href="/reservations">
                <Button variant="outline" size="lg">
                  Reserve a Table
                </Button>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-sm border border-[#DCD7CE] bg-white shadow-[0_18px_40px_-24px_rgba(20,20,22,0.2)]">
              <iframe
                title="Dami Korean Kitchen & Sushi on Google Maps — Strada Grigore Alexandrescu 106A, Bucharest"
                src={mapEmbedSrc}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-[380px] sm:h-[440px] w-full border-0"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
