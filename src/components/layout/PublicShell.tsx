import * as React from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { FloatingActionChrome } from "@/components/layout/FloatingActionChrome";
import { WebMcpProvider } from "@/components/layout/WebMcpProvider";
import type { SiteSettings } from "@/lib/types";

interface PublicShellProps {
  settings: SiteSettings;
  children: React.ReactNode;
}

export function PublicShell({ settings, children }: PublicShellProps) {
  return (
    <div className="dami-cinema flex min-h-screen flex-col bg-[#070709] pb-16 text-[#F5F1E8] md:pb-0">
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

      <Navbar
        phone={settings.phone}
        phoneHref={settings.phoneHref}
        socialLinks={settings.socialLinks}
      />

      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>

      <Footer settings={settings} />

      <FloatingActionChrome
        phone={settings.phone}
        phoneHref={settings.phoneHref}
        mapsUrl={settings.mapsUrl}
      />

      <WebMcpProvider />
    </div>
  );
}
