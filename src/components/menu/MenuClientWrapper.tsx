"use client";

import { useSearchParams } from "next/navigation";
import { MenuShowcase } from "@/components/MenuShowcase";
import type { MenuCategory, MenuItem } from "@/lib/types";

export function MenuClientWrapper({
  categories,
  items,
}: {
  categories: MenuCategory[];
  items: MenuItem[];
}) {
  const searchParams = useSearchParams();
  const category = searchParams.get("category") || "all";
  const q = searchParams.get("q") || "";
  const dietary = searchParams.get("dietary") || "all";

  return (
    <MenuShowcase
      key={`${category}|${q}|${dietary}`}
      categories={categories}
      items={items}
      initialCategory={category}
      initialQuery={q}
      initialDietary={dietary}
    />
  );
}
