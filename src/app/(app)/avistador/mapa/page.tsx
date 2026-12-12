// Mapa inmersivo de focos de residuos para el avistador (misma informacion, nuevo diseno).
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { SpotsMapLazy } from "@/features/map";
import { toMapSpots } from "@/features/map/map-spots";
import { CountsOverlay, MapTitleCard } from "@/features/map/map-overlay";
import { listSpots } from "@/features/spots/queries";
import { cn } from "@/lib/utils";

export default async function Page() {
  const spots = await listSpots();

  return (
    <main className="relative -mx-4 -mt-5 md:-mx-8 md:-mt-6">
      <div className="suma-map-full relative h-[calc(100svh-10.5rem)] min-h-[540px] w-full overflow-hidden bg-[#0B2A44] md:h-[calc(100svh-8rem)]">
        <SpotsMapLazy spots={toMapSpots(spots)} fullHeight />
        <MapTitleCard
          title="Mapa de focos de residuos"
          subtitle="Los focos marcados en verde ya fueron recogidos."
          action={
            <Link
              href="/avistador/reportar"
              className={cn(buttonVariants({ variant: "cta" }), "rounded-full")}
            >
              + Reportar foco
            </Link>
          }
        />
        <CountsOverlay spots={spots} />
      </div>
    </main>
  );
}
