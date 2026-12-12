// Mapa de focos de residuos y conteo por estado para la empresa. RPC: ninguna.

import { CompanyPageHeader } from "@/components/layout/CompanyPageHeader";
import { SpotsMapLazy } from "@/features/map";
import { SpotCounts, toMapSpots } from "@/features/map/map-spots";
import { listSpots } from "@/features/spots/queries";

export default async function Page() {
  const spots = await listSpots();

  return (
    <main className="space-y-6">
      <CompanyPageHeader
        title="Mapa de focos de residuos"
        subtitle="Visualiza los focos reportados en playas, canales y zonas turísticas de Cartagena."
      />
      <div className="space-y-4 rounded-3xl bg-white p-5 shadow-[0_10px_30px_rgba(27,59,95,0.07)] ring-1 ring-[#D5E6F5]">
        <SpotCounts spots={spots} />
        <SpotsMapLazy spots={toMapSpots(spots)} />
      </div>
    </main>
  );
}
