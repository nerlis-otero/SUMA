import type { MapSpot } from "@/features/spots/queries";

import { SPOT_STATUS_COLORS } from "./spot-status";

export function toMapSpots(spots: MapSpot[]) {
  return spots.map(({ material, ...spot }) => ({
    ...spot,
    subtitle: material ? `${material.category} · ${material.presentation}` : undefined,
  }));
}

export function SpotCounts({ spots }: { spots: MapSpot[] }) {
  const counts = { reportado: 0, asignado: 0, recogido: 0 };
  for (const { status } of spots) counts[status] += 1;

  const items = [
    { label: "Reportados", value: counts.reportado, color: SPOT_STATUS_COLORS.reportado },
    { label: "Asignados", value: counts.asignado, color: SPOT_STATUS_COLORS.asignado },
    { label: "Recogidos", value: counts.recogido, color: SPOT_STATUS_COLORS.recogido },
  ] as const;

  return (
    <ul aria-label="Focos por estado" className="flex flex-wrap gap-2.5 text-sm">
      {items.map((item) => (
        <li
          key={item.label}
          className="inline-flex items-center gap-2 rounded-full bg-[#F3F9FE] px-3.5 py-1 font-medium text-[#1B3B5F] ring-1 ring-[#D5E6F5]"
        >
          <span
            aria-hidden="true"
            className="size-2.5 rounded-full"
            style={{ backgroundColor: item.color }}
          />
          <span>
            {item.label}: <strong>{item.value}</strong>
          </span>
        </li>
      ))}
    </ul>
  );
}
