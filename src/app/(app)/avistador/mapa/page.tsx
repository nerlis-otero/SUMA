// Mapa inmersivo de focos de residuos para el avistador.
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { SpotsMapLazy } from "@/features/map";
import { toMapSpots } from "@/features/map/map-spots";
import { listSpots } from "@/features/spots/queries";
import { cn } from "@/lib/utils";

export default async function Page() {
  const spots = await listSpots();

  return (
    <main>
      <SpotsMapLazy
        spots={toMapSpots(spots)}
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
    </main>
  );
}
