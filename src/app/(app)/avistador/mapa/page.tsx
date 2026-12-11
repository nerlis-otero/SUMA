// Mapa de focos de residuos y conteo por estado para el avistador. RPC: ninguna.

import { SpotsMapLazy } from "@/features/map";
import { SpotCounts, toMapSpots } from "@/features/map/map-spots";
import { listSpots } from "@/features/spots/queries";

export default async function Page() {
  const spots = await listSpots();

  return (
    <main className="space-y-4">
      <h1 className="text-2xl font-semibold">Mapa de focos de residuos</h1>
      <p className="text-sm text-muted-foreground">Los focos marcados en verde ya fueron recogidos.</p>
      <SpotCounts spots={spots} />
      <SpotsMapLazy spots={toMapSpots(spots)} />
    </main>
  );
}
