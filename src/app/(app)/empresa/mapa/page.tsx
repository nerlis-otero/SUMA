// Mapa inmersivo de focos de residuos para la empresa.
import { SpotsMapLazy } from "@/features/map";
import { toMapSpots } from "@/features/map/map-spots";
import { listSpots } from "@/features/spots/queries";

export default async function Page() {
  const spots = await listSpots();

  return (
    <main>
      <SpotsMapLazy
        spots={toMapSpots(spots)}
        title="Mapa de focos de residuos"
        subtitle="Visualiza los focos reportados en playas, canales y zonas turísticas de Cartagena."
      />
    </main>
  );
}
