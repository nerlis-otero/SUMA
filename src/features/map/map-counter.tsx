"use client";

import { useId, useState } from "react";

import { SPOT_STATUS_LABELS } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Enums } from "@/types/database";

import { MAP_GLASS } from "./map-overlay";
import { SpotGlyph } from "./spot-glyph";
import { SPOT_STATUSES } from "./spot-status";

function ChartIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" className="size-5" aria-hidden="true">
      <path d="M4.5 15.5V10.5M10 15.5V5M15.5 15.5V8" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Total de focos abajo a la derecha; el boton de grafica despliega el
 * desglose por estado con el mismo simbolo de los marcadores (leyenda).
 */
export function MapSpotsCounter({
  spots,
}: {
  spots: readonly { status: Enums<"spot_status"> }[];
}) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const counts = { reportado: 0, asignado: 0, recogido: 0 };
  for (const { status } of spots) counts[status] += 1;

  return (
    <div className="pointer-events-auto flex flex-col items-end gap-2">
      {open ? (
        <ul id={panelId} aria-label="Focos por estado" className={cn(MAP_GLASS, "min-w-48 space-y-2 px-4 py-3 text-sm")}>
          {SPOT_STATUSES.map((status) => (
            <li key={status} className="flex items-center gap-2.5">
              <SpotGlyph status={status} size={18} />
              <span className="flex-1">{SPOT_STATUS_LABELS[status]}</span>
              <strong className="tabular-nums">{counts[status]}</strong>
            </li>
          ))}
        </ul>
      ) : null}
      <div className="flex items-center gap-2">
        <p className={cn(MAP_GLASS, "inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold whitespace-nowrap")}>
          <span aria-hidden="true" className="size-2.5 shrink-0 rounded-full bg-[#4ADE80]" />
          Focos reportados:
          <strong className="text-base text-[#86E36B] tabular-nums">{spots.length}</strong>
        </p>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls={open ? panelId : undefined}
          aria-label={open ? "Ocultar focos por estado" : "Ver focos por estado"}
          title="Focos por estado"
          className={cn(
            MAP_GLASS,
            "grid size-11 place-items-center transition-colors hover:bg-[#0B2A44]/85 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none",
            open && "bg-primary hover:bg-primary",
          )}
        >
          <ChartIcon />
        </button>
      </div>
    </div>
  );
}
