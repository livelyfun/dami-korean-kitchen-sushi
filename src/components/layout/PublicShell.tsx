import * as React from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PageContentReveal } from "@/components/navigation/PageContentReveal";
import type { SiteSettings } from "@/lib/types";

interface PublicShellProps {
  settings: SiteSettings;
  children: React.ReactNode;
}

export function PublicShell({ settings, children }: PublicShellProps) {
  return (
    <div className="dami-cinema flex min-h-screen flex-col bg-[#070709] text-[#F5F1E8]">
      {/* Subtle organic cinema grain overlay (0 network requests) */}
      <div aria-hidden="true" className="cinema-grain" />

      {/* Scroll-driven top hairline progress bar */}
      <div aria-hidden="true" className="cinema-scroll-progress" />

      {/* Accessible skip link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[90] focus:rounded-full focus:bg-[#E8C476] focus:px-5 focus:py-2.5 focus:text-xs focus:font-bold focus:text-[#070709]"
      >
        Skip to main content
      </a>

      <Navbar phone={settings.phone} phoneHref={settings.phoneHref} />

      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        <PageContentReveal>{children}</PageContentReveal>
      </main>

      <Footer settings={settings} />
    </div>
  );
}
