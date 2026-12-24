"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarCheck,
  Home,
  MapPin,
  Phone,
  UtensilsCrossed,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface FloatingActionChromeProps {
  phone: string;
  phoneHref: string;
  mapsUrl: string;
}

const WHATSAPP_DEFAULT_MESSAGE =
  "Hello Dami Bucharest! I would like to inquire about a table or menu.";

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.47 0 .11 5.36.11 11.95c0 2.11.55 4.17 1.6 5.99L0 24l6.23-1.63a11.92 11.92 0 0 0 5.83 1.49h.01c6.59 0 11.95-5.36 11.95-11.95 0-3.19-1.24-6.19-3.5-8.43Zm-8.45 18.36h-.01a9.9 9.9 0 0 1-5.04-1.38l-.36-.21-3.7.97.99-3.6-.24-.37a9.89 9.89 0 0 1-1.52-5.3c0-5.47 4.45-9.92 9.93-9.92a9.87 9.87 0 0 1 7.01 2.91 9.85 9.85 0 0 1 2.9 7.02c0 5.47-4.45 9.88-9.96 9.88Zm5.44-7.43c-.3-.15-1.76-.87-2.04-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.08.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.42-.07-.12-.27-.2-.57-.35Z" />
    </svg>
  );
}

export function FloatingActionChrome({
  phone,
  phoneHref,
  mapsUrl,
}: FloatingActionChromeProps) {
  const pathname = usePathname();
  const digits = phone.replace(/\D/g, "") || "40770282015";
  const whatsappUrl = `https://wa.me/${digits}?text=${encodeURIComponent(
    WHATSAPP_DEFAULT_MESSAGE
  )}`;

  const isHome = pathname === "/";
  const isMenu = pathname.startsWith("/menu");
  const isReserve = pathname.startsWith("/reservations");

  return (
    <>
      {/* Sticky Floating WhatsApp Button (bottom-right corner) */}
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Dami on WhatsApp"
        className="fixed right-4 bottom-[84px] z-40 inline-flex h-12 w-12 items-center justify-center gap-2 rounded-full bg-[#25D366] text-[#070709] shadow-[0_12px_30px_-6px_rgba(37,211,102,0.55)] ring-1 ring-white/25 transition-all duration-200 hover:scale-105 hover:bg-[#20BD5A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25D366] sm:w-auto sm:px-4 md:right-6 md:bottom-6"
      >
        <WhatsAppIcon className="h-5 w-5 shrink-0" />
        <span className="hidden text-xs font-bold tracking-wide sm:inline">
          WhatsApp
        </span>
      </a>

      {/* Mobile-Only Bottom Navigation Bar */}
      <nav
        aria-label="Mobile quick navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-[#E8C476]/22 bg-[#0B0B10]/94 pb-[env(safe-area-inset-bottom)] shadow-[0_-10px_30px_rgba(0,0,0,0.65)] backdrop-blur-xl md:hidden"
      >
        <div className="grid h-16 grid-cols-5 items-center px-1">
          <Link
            href="/"
            className={cn(
              "flex flex-col items-center justify-center gap-1 rounded-lg py-1.5 text-[10px] font-medium tracking-wide transition-colors",
              isHome
                ? "text-[#F5D993]"
                : "text-[#A1A1AA] hover:text-[#F5F1E8]"
            )}
          >
            <Home className="h-5 w-5" aria-hidden="true" />
            <span>Home</span>
          </Link>

          <Link
            href="/menu"
            className={cn(
              "flex flex-col items-center justify-center gap-1 rounded-lg py-1.5 text-[10px] font-medium tracking-wide transition-colors",
              isMenu
                ? "text-[#F5D993]"
                : "text-[#A1A1AA] hover:text-[#F5F1E8]"
            )}
          >
            <UtensilsCrossed className="h-5 w-5" aria-hidden="true" />
            <span>Menu</span>
          </Link>

          <Link
            href="/reservations"
            aria-label="Reserve a table"
            className="flex flex-col items-center justify-center"
          >
            <span
              className={cn(
                "inline-flex h-11 w-11 -translate-y-2 items-center justify-center rounded-full bg-gradient-to-r from-[#E8C476] to-[#D4A752] text-[#070709] shadow-[0_8px_22px_-4px_rgba(232,196,118,0.5)] ring-2 ring-[#0B0B10] transition-transform duration-150 active:scale-95",
                isReserve && "from-[#F5D993] to-[#E8C476]"
              )}
            >
              <CalendarCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <span
              className={cn(
                "-mt-1.5 text-[10px] font-bold tracking-wide",
                isReserve ? "text-[#F5D993]" : "text-[#E8C476]"
              )}
            >
              Reserve
            </span>
          </Link>

          <a
            href={phoneHref}
            className="flex flex-col items-center justify-center gap-1 rounded-lg py-1.5 text-[10px] font-medium tracking-wide text-[#A1A1AA] transition-colors hover:text-[#F5F1E8]"
          >
            <Phone className="h-5 w-5" aria-hidden="true" />
            <span>Call</span>
          </a>

          <a
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center justify-center gap-1 rounded-lg py-1.5 text-[10px] font-medium tracking-wide text-[#A1A1AA] transition-colors hover:text-[#F5F1E8]"
          >
            <MapPin className="h-5 w-5" aria-hidden="true" />
            <span>Maps</span>
          </a>
        </div>
      </nav>
    </>
  );
}
