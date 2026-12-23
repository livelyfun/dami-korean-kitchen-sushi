"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import {
  DINING_ZONES,
  DiningZone3DExplorer,
} from "@/components/three/DiningZone3DExplorer";
import { ReservationForm } from "@/components/ReservationForm";

const VALID_ZONES = new Set(DINING_ZONES.map((z) => z.value));

export function ReservationExperience({
  defaultZone = "Korean BBQ Table",
}: {
  defaultZone?: string;
}) {
  const searchParams = useSearchParams();
  const paramZone = searchParams.get("seating");
  const validParamZone =
    paramZone &&
    VALID_ZONES.has(paramZone as (typeof DINING_ZONES)[number]["value"])
      ? paramZone
      : null;

  const [overrideState, setOverrideState] = React.useState<{
    param: string | null;
    zone: string;
  } | null>(null);

  const selectedZone =
    overrideState && overrideState.param === validParamZone
      ? overrideState.zone
      : (validParamZone ?? defaultZone);

  const handleSelectZone = (zone: string) => {
    setOverrideState({ param: validParamZone, zone });
  };

  return (
    <div className="space-y-8">
      <DiningZone3DExplorer
        selectedZone={selectedZone}
        onSelectZone={handleSelectZone}
      />
      <ReservationForm
        selectedSeating={selectedZone}
        onSeatingChange={handleSelectZone}
      />
    </div>
  );
}
