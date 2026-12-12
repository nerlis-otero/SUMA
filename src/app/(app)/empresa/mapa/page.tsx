// Mapa inmersivo de focos de residuos para la empresa (misma informacion, nuevo diseno).
import { SpotsMapLazy } from "@/features/map";
import { toMapSpots } from "@/features/map/map-spots";
import { CountsOverlay, MapTitleCard } from "@/features/map/map-overlay";
import { listSpots } from "@/features/spots/queries";

export default async function Page() {
  const spots = await listSpots();

  return (
    <main className="relative -mx-4 -mt-5 md:-mx-8 md:-mt-6">
      <div className="suma-map-full relative h-[calc(100svh-10.5rem)] min-h-[540px] w-full overflow-hidden bg-[#0B2A44] md:h-[calc(100svh-8rem)]">
        <SpotsMapLazy spots={toMapSpots(spots)} fullHeight />
        <MapTitleCard
          title="Mapa de focos de residuos"
          subtitle="Visualiza los focos reportados en playas, canales y zonas turísticas de Cartagena."
        />
        <CountsOverlay spots={spots} />
      </div>
    </main>
  );
}
