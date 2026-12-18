import Link from "next/link";
import { MapPin, Phone, ExternalLink } from "lucide-react";
import type { SiteSettings } from "@/lib/types";

interface FooterProps {
  settings: SiteSettings;
  logoUrl?: string;
}

export function Footer({
  settings,
  logoUrl = "/images/dami-logo.png",
}: FooterProps) {
  return (
    <footer className="bg-[#141416] text-white border-t border-white/10">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
          {/* Official DAMI White & Gold Brand Logo */}
          <div className="md:col-span-5 space-y-5">
            <Link href="/" className="inline-block">
              <img
                src={logoUrl}
                alt="Dami Korean Kitchen & Sushi — Korean B.B.Q, Sushi Bar, Lunch Special"
                width={260}
                height={182}
                loading="lazy"
                className="h-28 w-auto object-contain"
              />
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-[#A1A1AA]">
              Authentic Korean B.B.Q, traditional Seoul stews, and freshly sliced artisan
              sushi in the heart of Dorobanți, Bucharest.
            </p>
          </div>

          {/* Navigation */}
          <div className="md:col-span-3 space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F2CB78]">
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm text-[#D4D4D8]">
              <li>
                <Link href="/" className="hover:text-[#F2CB78] transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/menu" className="hover:text-[#F2CB78] transition-colors">
                  Full Menu
                </Link>
              </li>
              <li>
                <Link
                  href="/menu?category=sushi-bar"
                  className="hover:text-[#F2CB78] transition-colors"
                >
                  Sushi Bar
                </Link>
              </li>
              <li>
                <Link
                  href="/reservations"
                  className="hover:text-[#F2CB78] transition-colors"
                >
                  Reservations
                </Link>
              </li>
              <li>
                <Link href="/#faq" className="hover:text-[#F2CB78] transition-colors">
                  FAQs
                </Link>
              </li>
            </ul>
          </div>

          {/* Location & Hours */}
          <div className="md:col-span-4 space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F2CB78]">
              Visit &amp; Contact
            </h3>
            <div className="space-y-3 text-sm text-[#D4D4D8]">
              <p className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#F2CB78]" aria-hidden="true" />
                <span>
                  {settings.address}, {settings.neighborhood}, {settings.city},{" "}
                  {settings.country}
                </span>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#F2CB78]" aria-hidden="true" />
                <a
                  href={settings.phoneHref}
                  className="font-semibold text-white hover:text-[#F2CB78] tabular-nums"
                >
                  {settings.phone}
                </a>
              </p>
              <div className="pt-1 text-xs text-[#A1A1AA] space-y-1">
                <p>{settings.hoursWeekday}</p>
                <p>{settings.hoursSunday}</p>
              </div>
              <a
                href={settings.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 pt-2 text-xs font-semibold text-[#F2CB78] hover:underline"
              >
                Directions on Google Maps
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-[#71717A] sm:flex-row">
          <p>
            © {new Date().getFullYear()} Dami Korean Kitchen &amp; Sushi. Bucharest,
            Romania.
          </p>
          <p>{settings.subline}</p>
        </div>
      </div>
    </footer>
  );
}
