import type { MapSpot } from "@/features/spots/queries";

import { SpotGlyph } from "./spot-glyph";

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
    { label: "Reportados", value: counts.reportado, status: "reportado" },
    { label: "Asignados", value: counts.asignado, status: "asignado" },
    { label: "Recogidos", value: counts.recogido, status: "recogido" },
  ] as const;

  return (
    <ul aria-label="Focos por estado" className="flex flex-wrap gap-2.5 text-sm">
      {items.map((item) => (
        <li
          key={item.label}
          className="inline-flex items-center gap-2 rounded-full bg-[#F3F9FE] px-3.5 py-1 font-medium text-[#1B3B5F] ring-1 ring-[#D5E6F5]"
        >
          <SpotGlyph status={item.status} size={16} />
          <span>
            {item.label}: <strong>{item.value}</strong>
          </span>
        </li>
      ))}
    </ul>
  );
}
