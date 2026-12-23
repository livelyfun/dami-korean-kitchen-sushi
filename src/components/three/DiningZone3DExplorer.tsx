"use client";

import { Flame, Fish, Lamp, Armchair, Check } from "lucide-react";
import { Cinematic3DCard } from "@/components/three/Cinematic3DCard";
import { cn } from "@/lib/utils";

export interface DiningZone {
  id: string;
  value: "Korean BBQ Table" | "Sushi Counter" | "Indoor Dining" | "Quiet Corner";
  ko: string;
  title: string;
  vibe: string;
  capacity: string;
  pairing: string;
  icon: typeof Flame;
}

export const DINING_ZONES: DiningZone[] = [
  {
    id: "kbbq",
    value: "Korean BBQ Table",
    ko: "바비큐 테이블",
    title: "Korean B.B.Q Table",
    vibe: "Warm cast-iron hearth, ssam wraps & vibrant group energy",
    capacity: "2 – 8 guests",
    pairing: "Samgyeopsal · Beef Bulgogi · Soju",
    icon: Flame,
  },
  {
    id: "sushi",
    value: "Sushi Counter",
    ko: "스시 카운터",
    title: "Sushi Bar Counter",
    vibe: "Front-row knife craft & torch-seared Aburi Oshi theater",
    capacity: "1 – 4 guests",
    pairing: "Salmon Sashimi · Dami Oshi Platter",
    icon: Fish,
  },
  {
    id: "indoor",
    value: "Indoor Dining",
    ko: "홀 다이닝",
    title: "Main Sanctuary",
    vibe: "Lantern-lit timber room for mixed Korean & sushi feasts",
    capacity: "2 – 12 guests",
    pairing: "Kimchi Jjigae · Dolsot Bibimbap",
    icon: Lamp,
  },
  {
    id: "quiet",
    value: "Quiet Corner",
    ko: "프라이빗 코너",
    title: "Quiet Corner Booth",
    vibe: "Intimate acoustic alcove ideal for date nights & talks",
    capacity: "2 – 4 guests",
    pairing: "Yuzu Barley Tea · Dragon Roll",
    icon: Armchair,
  },
];

interface DiningZone3DExplorerProps {
  selectedZone: string;
  onSelectZone: (zone: DiningZone["value"]) => void;
}

export function DiningZone3DExplorer({
  selectedZone,
  onSelectZone,
}: DiningZone3DExplorerProps) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E8C476]">
          Interactive 3D Seating Explorer · Select Your Atmosphere
        </p>
        <span className="text-[11px] text-[#A1A1AA]">
          Active: <strong className="text-[#F5F1E8]">{selectedZone}</strong>
        </span>
      </div>

      <div
        role="radiogroup"
        aria-label="Choose dining room atmosphere"
        className="grid grid-cols-1 gap-3.5 sm:grid-cols-2"
      >
        {DINING_ZONES.map((zone) => {
          const Icon = zone.icon;
          const active = selectedZone === zone.value;
          return (
            <Cinematic3DCard
              key={zone.id}
              maxTilt={5.5}
              className={cn(
                "rounded-sm border transition-all duration-300",
                active
                  ? "border-[#E8C476] bg-[#161510] shadow-[0_0_32px_-12px_rgba(232,196,118,0.45)]"
                  : "border-white/10 bg-[#111117] hover:border-[#E8C476]/45"
              )}
            >
              <button
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onSelectZone(zone.value)}
                className="relative z-10 flex h-full w-full flex-col justify-between p-4 sm:p-5 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8C476]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        "flex h-9 w-9 items-center justify-center rounded-sm border",
                        active
                          ? "border-[#E8C476] bg-[#E8C476] text-[#070709]"
                          : "border-white/12 bg-white/[0.04] text-[#E8C476]"
                      )}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="flex items-center gap-2">
                      <span
                        lang="ko"
                        className="font-[family-name:var(--font-noto-serif-kr)] text-[11px] text-[#E8C476]/85"
                      >
                        {zone.ko}
                      </span>
                      {active && (
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#E8C476] text-[#070709]">
                          <Check className="h-3 w-3 stroke-[3]" aria-hidden="true" />
                        </span>
                      )}
                    </div>
                  </div>
                  <h3 className="mt-3.5 font-serif text-xl font-semibold text-[#F5F1E8]">
                    {zone.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#A1A1AA]">
                    {zone.vibe}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/8 pt-3 text-[11px]">
                  <span className="text-[#D4D4D8]">{zone.capacity}</span>
                  <span className="text-[#E8C476] truncate max-w-[190px]">
                    {zone.pairing}
                  </span>
                </div>
              </button>
            </Cinematic3DCard>
          );
        })}
      </div>
    </div>
  );
}
