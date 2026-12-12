import type { ReactNode } from "react";

import { SPOT_STATUS_LABELS } from "@/lib/format";
import type { Enums } from "@/types/database";

import { SPOT_STATUSES, SPOT_STATUS_COLORS } from "./spot-status";

function LeafIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="size-6 shrink-0 text-[#7EC034]" aria-hidden="true">
      <path d="M5 19C5 11 11 5 19 5C19 13 13 19 5 19Z" fill="currentColor" opacity="0.9" />
      <path d="M5 19L13 11" stroke="#0B2A44" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

/** Tarjeta de titulo flotante sobre el mapa (diseno de referencia). */
export function MapTitleCard({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="absolute top-3 left-3 z-[500] flex max-w-md items-start gap-3 rounded-2xl border border-white/15 bg-[#0B2A44]/60 px-4 py-3 text-white shadow-xl backdrop-blur-md sm:top-4 sm:left-4">
      <LeafIcon />
      <div className="min-w-0 space-y-1.5">
        <h1 className="text-base leading-tight font-extrabold sm:text-lg">{title}</h1>
        {subtitle ? <p className="text-xs leading-snug text-white/75 sm:text-sm">{subtitle}</p> : null}
        {action ? <div className="pt-1">{action}</div> : null}
      </div>
    </div>
  );
}

/** Conteos por estado como pildoras oscuras abajo a la derecha del mapa. */
export function CountsOverlay({
  spots,
}: {
  spots: readonly { status: Enums<"spot_status"> }[];
}) {
  const counts = { reportado: 0, asignado: 0, recogido: 0 };
  for (const { status } of spots) counts[status] += 1;

  return (
    <ul
      aria-label="Focos por estado"
      className="absolute right-3 bottom-3 z-[500] flex max-w-[calc(100%-1.5rem)] flex-wrap justify-end gap-1.5 sm:right-4 sm:bottom-4"
    >
      {SPOT_STATUSES.map((status) => (
        <li
          key={status}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#0B2A44]/60 px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-white ring-1 ring-white/15 backdrop-blur-md"
        >
          <span
            aria-hidden="true"
            className="size-2 shrink-0 rounded-full"
            style={{ backgroundColor: SPOT_STATUS_COLORS[status] }}
          />
          {status === "reportado" ? "Reportados" : status === "asignado" ? "Asignados" : "Recogidos"}:
          <strong>{counts[status]}</strong>
        </li>
      ))}
      <span className="sr-only">{SPOT_STATUS_LABELS.reportado}, {SPOT_STATUS_LABELS.asignado} y {SPOT_STATUS_LABELS.recogido}</span>
    </ul>
  );
}
