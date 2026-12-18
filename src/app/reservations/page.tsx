import type { Metadata } from "next";
import { MapPin, Phone, Clock } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { ReservationForm } from "@/components/ReservationForm";
import { Footer } from "@/components/Footer";
import { StructuredData } from "@/components/StructuredData";
import { getSiteSettings } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Table Reservations — Dorobanți, Bucharest",
  description:
    "Book a table online at Dami Korean Kitchen & Sushi, Strada Grigore Alexandrescu 106A, Bucharest. Instant confirmation for Korean B.B.Q, dinner, or Sushi Bar seating.",
  alternates: { canonical: "/reservations" },
};

export default async function ReservationsPage() {
  const settings = await getSiteSettings();

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F4]">
      <StructuredData
        settings={settings}
        breadcrumbs={[
          { name: "Home", url: "/" },
          { name: "Reservations", url: "/reservations" },
        ]}
      />

      <Navbar phone={settings.phone} phoneHref={settings.phoneHref} />

      <main className="flex-1">
        <section className="obsidian-stone py-16 text-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <p
              lang="ko"
              className="font-[family-name:var(--font-noto-serif-kr)] text-xs tracking-[0.24em] text-[#F2CB78]"
            >
              테이블 예약 · RESERVE
            </p>
            <h1 className="mt-2 font-serif text-4xl sm:text-5xl font-semibold">
              Reserve Your Table at Dami
            </h1>
            <p className="mt-3 max-w-xl text-sm sm:text-base text-[#D4D4D8]">
              Join us in Dorobanți for authentic Korean B.B.Q, sizzling bibimbap, and
              precision-cut sushi.
            </p>
          </div>
        </section>

        <section className="py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <ReservationForm />
            </div>

            <aside className="lg:col-span-5 space-y-6">
              <div className="rounded-sm border border-[#E5E2DC] bg-white p-6 sm:p-8 space-y-6">
                <h2 className="font-serif text-2xl font-semibold text-[#141416]">
                  Dining Information
                </h2>

                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#9A742B]" aria-hidden="true" />
                  <div className="text-sm text-[#52525B]">
                    <p className="font-semibold text-[#141416]">Location</p>
                    <p className="mt-0.5">
                      {settings.address}, {settings.neighborhood}, {settings.city}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 border-t border-[#F0EDE6] pt-4">
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#9A742B]" aria-hidden="true" />
                  <div className="text-sm text-[#52525B]">
                    <p className="font-semibold text-[#141416]">Hours</p>
                    <p className="mt-0.5">{settings.hoursWeekday}</p>
                    <p>{settings.hoursSunday}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 border-t border-[#F0EDE6] pt-4">
                  <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#9A742B]" aria-hidden="true" />
                  <div className="text-sm text-[#52525B]">
                    <p className="font-semibold text-[#141416]">Direct Host Desk</p>
                    <a
                      href={settings.phoneHref}
                      className="mt-0.5 inline-block font-semibold text-[#141416] hover:text-[#9A742B]"
                    >
                      {settings.phone}
                    </a>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </section>
      </main>

      <Footer settings={settings} logoUrl={settings.logoUrl} />
    </div>
  );
}
