import type { MapSpot } from "@/features/spots/queries";

export function toMapSpots(spots: MapSpot[]) {
  return spots.map(({ material, ...spot }) => ({
    ...spot,
    subtitle: material ? `${material.category} · ${material.presentation}` : undefined,
  }));
}

export function SpotCounts({ spots }: { spots: MapSpot[] }) {
  const counts = { reportado: 0, asignado: 0, recogido: 0 };
  for (const { status } of spots) counts[status] += 1;

  return (
    <ul aria-label="Focos por estado" className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
      <li>Reportados: {counts.reportado}</li>
      <li>Asignados: {counts.asignado}</li>
      <li>Recogidos: {counts.recogido}</li>
    </ul>
  );
}
