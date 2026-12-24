import { Suspense } from "react";
import type { Metadata } from "next";
import { MapPin, Phone, Clock, Navigation } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { ReservationExperience } from "@/components/interactive/ReservationExperience";
import { ReservationForm } from "@/components/ReservationForm";
import { StructuredData } from "@/components/StructuredData";
import { SocialLinks } from "@/components/SocialLinks";
import { SmartImage } from "@/components/media/SmartImage";
import { cdnAsset } from "@/lib/media";
import { getSiteSettings } from "@/lib/queries";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Table Reservations — Dorobanți, Bucharest",
  description:
    "Book a table online at Dami Korean Kitchen & Sushi, Strada Grigore Alexandrescu 106A, Dorobanți, Bucharest. Rezervări masă restaurant coreean București — instant confirmation for Korean B.B.Q, dinner, or Sushi Bar seating.",
  keywords: [
    "Dami Bucharest reservations",
    "Rezervare masa restaurant coreean Bucuresti",
    "Book Korean BBQ Bucharest",
    "Sushi Bar reservation Dorobanti",
  ],
  alternates: { canonical: "/reservations" },
};

export default async function ReservationsPage() {
  const settings = await getSiteSettings();

  return (
    <PublicShell settings={settings}>
      <StructuredData
        settings={settings}
        breadcrumbs={[
          { name: "Home", url: "/" },
          { name: "Reservations", url: "/reservations" },
        ]}
        includeVideos={false}
      />

      <section className="relative overflow-hidden border-b border-[#E8C476]/14 pt-32 pb-16 sm:pt-36 sm:pb-20 text-[#F5F1E8]">
        <SmartImage
          src={cdnAsset("maps-interior.jpg")}
          alt="Dami Korean Kitchen & Sushi dining room seating in Dorobanți, Bucharest"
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
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p
            lang="ko"
            className="font-[family-name:var(--font-noto-serif-kr)] text-xs tracking-[0.26em] text-[#E8C476]"
          >
            테이블 예약 · RESERVE
          </p>
          <h1 className="mt-2 font-serif text-4xl sm:text-6xl font-semibold">
            Reserve Your Table at Dami
          </h1>
          <p className="aeo-speakable mt-4 max-w-xl text-sm sm:text-base text-[#A1A1AA]">
            Select your dining atmosphere in our interactive 3D seating explorer and
            receive an instant DAMI confirmation code — zero booking fees, 6 minutes
            from Piața Victoriei Metro.
          </p>
        </div>
      </section>

      <section className="py-16 sm:py-20 bg-[#070709]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Suspense fallback={<ReservationForm />}>
              <ReservationExperience />
            </Suspense>
          </div>

          <aside className="lg:col-span-5 space-y-6">
            <div className="sticky top-24 rounded-sm border border-[#E8C476]/22 bg-[#101016] p-6 sm:p-8 space-y-6">
              <h2 className="font-serif text-3xl font-semibold text-[#F5F1E8]">
                Dining Information
              </h2>

              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#E8C476]" aria-hidden="true" />
                <div className="text-sm text-[#A1A1AA]">
                  <p className="font-semibold text-[#F5F1E8]">Location</p>
                  <p className="mt-0.5">
                    {settings.address}, {settings.neighborhood}, {settings.city}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 border-t border-white/8 pt-4">
                <Navigation className="mt-0.5 h-5 w-5 shrink-0 text-[#E8C476]" aria-hidden="true" />
                <div className="text-sm text-[#A1A1AA]">
                  <p className="font-semibold text-[#F5F1E8]">
                    Transit &amp; Landmarks
                  </p>
                  <p className="mt-0.5">
                    Piața Victoriei Metro (M1/M2): 6 min walk · Piața Romană Metro
                    (M2): 9 min walk · Off Calea Dorobanți.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 border-t border-white/8 pt-4">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#E8C476]" aria-hidden="true" />
                <div className="text-sm text-[#A1A1AA]">
                  <p className="font-semibold text-[#F5F1E8]">Hours</p>
                  <p className="mt-0.5">{settings.hoursWeekday}</p>
                  <p>{settings.hoursSunday}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 border-t border-white/8 pt-4">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#E8C476]" aria-hidden="true" />
                <div className="text-sm text-[#A1A1AA]">
                  <p className="font-semibold text-[#F5F1E8]">Direct Host Desk</p>
                  <a
                    href={settings.phoneHref}
                    className="mt-0.5 inline-block font-semibold text-[#F5D993] hover:underline tabular-nums"
                  >
                    {settings.phone}
                  </a>
                </div>
              </div>

              {(settings.socialLinks?.facebook || settings.socialLinks?.instagram) && (
                <div className="border-t border-white/8 pt-4">
                  <p className="mb-2.5 text-sm font-semibold text-[#F5F1E8]">
                    Follow Dami
                  </p>
                  <SocialLinks socialLinks={settings.socialLinks} variant="pill" />
                </div>
              )}
            </div>
          </aside>
        </div>
      </section>
    </PublicShell>
  );
}
