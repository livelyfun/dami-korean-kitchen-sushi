"use client";

import dynamic from "next/dynamic";
import { ViewportDefer } from "@/components/perf/ViewportDefer";
import type { MenuCategory, MenuItem, SiteSettings } from "@/lib/types";

const CravingConcierge = dynamic(
  () =>
    import("@/components/interactive/CravingConcierge").then(
      (mod) => mod.CravingConcierge
    ),
  { ssr: false }
);

const MenuShowcase = dynamic(
  () => import("@/components/MenuShowcase").then((mod) => mod.MenuShowcase),
  { ssr: false }
);

const ReservationExperience = dynamic(
  () =>
    import("@/components/interactive/ReservationExperience").then(
      (mod) => mod.ReservationExperience
    ),
  { ssr: false }
);

const LocationSection = dynamic(
  () =>
    import("@/components/LocationSection").then((mod) => mod.LocationSection),
  { ssr: false }
);

export function DeferredCravingConcierge({ items }: { items: MenuItem[] }) {
  return (
    <ViewportDefer minHeightClass="min-h-[460px] bg-[#070709]">
      <CravingConcierge items={items} />
    </ViewportDefer>
  );
}

export function DeferredMenuShowcase({
  categories,
  items,
}: {
  categories: MenuCategory[];
  items: MenuItem[];
}) {
  return (
    <ViewportDefer minHeightClass="min-h-[640px] bg-[#09090D]">
      <MenuShowcase categories={categories} items={items} />
    </ViewportDefer>
  );
}

export function DeferredReservationExperience() {
  return (
    <ViewportDefer minHeightClass="min-h-[560px] rounded-sm border border-white/10 bg-[#101016]">
      <ReservationExperience />
    </ViewportDefer>
  );
}

export function DeferredLocationSection({
  settings,
}: {
  settings: SiteSettings;
}) {
  return (
    <ViewportDefer minHeightClass="min-h-[520px] bg-[#070709]">
      <LocationSection settings={settings} />
    </ViewportDefer>
  );
}
