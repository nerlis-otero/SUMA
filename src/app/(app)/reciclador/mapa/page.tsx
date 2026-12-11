// Mapa de focos de residuos y conteo por estado para el reciclador. RPC: ninguna.

import { SpotsMapLazy } from "@/features/map";
import { SpotCounts, toMapSpots } from "@/features/map/map-spots";
import { listSpots } from "@/features/spots/queries";

export default async function Page() {
  const spots = await listSpots();

  return (
    <main className="space-y-4">
      <h1 className="text-2xl font-semibold">Mapa de focos de residuos</h1>
      <SpotCounts spots={spots} />
      <SpotsMapLazy spots={toMapSpots(spots)} />
    </main>
  );
}
