"use client";

import * as React from "react";
import Link from "next/link";
import { Menu, Phone, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface NavbarProps {
  phone: string;
  phoneHref: string;
}

const navLinks = [
  { href: "/#story", label: "Our Story" },
  { href: "/menu", label: "Menu" },
  { href: "/menu?category=sushi-bar", label: "Sushi Bar" },
  { href: "/#pillars", label: "Lunch Special" },
  { href: "/#location", label: "Location" },
];

export function Navbar({ phone, phoneHref }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = React.useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#E5E2DC] bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Emblem & Wordmark */}
        <Link
          href="/"
          className="group flex items-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C69C46]"
          aria-label="Dami Korean Kitchen & Sushi Home"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-sm bg-[#141416] p-1.5 transition-transform duration-200 group-hover:scale-[1.03]">
            {/* Hanok Roof & Gold Brushstroke Mark matching DAMI brand */}
            <svg
              viewBox="0 0 64 42"
              className="h-full w-full"
              aria-hidden="true"
              fill="none"
            >
              <path
                d="M4 25C13 21 20 14 23 7C29 9 35 9 41 7C44 14 51 21 60 25C49 29 15 29 4 25Z"
                stroke="#FFFFFF"
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
              <path
                d="M15 24.5C25 22.8 39 22.8 49 24.5"
                stroke="#F2CB78"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div className="flex flex-col">
            <span className="font-serif text-xl font-bold tracking-[0.18em] text-[#141416] leading-none">
              DAMI
            </span>
            <span className="mt-1 text-[10px] font-medium tracking-[0.2em] uppercase text-[#8E6B23]">
              Korean Kitchen &amp; Sushi
            </span>
          </div>
        </Link>

        {/* Centered Navigation */}
        <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-8">
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-[#27272B] transition-colors hover:text-[#9A742B] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C69C46]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Right Contact & Reserve CTA */}
        <div className="hidden md:flex items-center gap-5">
          <a
            href={phoneHref}
            className="flex items-center gap-2 text-right group focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C69C46]"
          >
            <Phone className="h-3.5 w-3.5 text-[#9A742B]" aria-hidden="true" />
            <div className="flex flex-col">
              <span className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#71717A]">
                Reservations
              </span>
              <span className="text-sm font-bold tracking-tight text-[#141416] tabular-nums group-hover:text-[#9A742B] transition-colors">
                {phone}
              </span>
            </div>
          </a>
          <Link href="/reservations">
            <Button size="default" variant="default">
              Reserve Table
            </Button>
          </Link>
        </div>

        {/* Mobile Menu Trigger */}
        <button
          type="button"
          className="inline-flex lg:hidden items-center justify-center rounded-sm p-2 text-[#141416] hover:bg-[#F7F4EE] cursor-pointer"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <div
        className={cn(
          "lg:hidden border-t border-[#E5E2DC] bg-white px-4 pb-6 pt-4 transition-all",
          mobileOpen ? "block" : "hidden"
        )}
      >
        <nav aria-label="Mobile navigation" className="flex flex-col gap-3">
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="rounded-sm px-2 py-2 text-base font-medium text-[#141416] hover:bg-[#F7F4EE]"
            >
              {item.label}
            </Link>
          ))}
          <div className="mt-3 flex flex-col gap-3 border-t border-[#E5E2DC] pt-4">
            <a
              href={phoneHref}
              className="flex items-center gap-2 text-sm font-semibold text-[#141416]"
            >
              <Phone className="h-4 w-4 text-[#9A742B]" aria-hidden="true" />
              {phone}
            </a>
            <Link href="/reservations" onClick={() => setMobileOpen(false)}>
              <Button className="w-full" variant="default">
                Reserve Table
              </Button>
            </Link>
          </div>
        </nav>
      </div>
    </header>
  );
}
