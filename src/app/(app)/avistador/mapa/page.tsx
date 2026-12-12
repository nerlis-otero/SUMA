// Mapa de focos de residuos y conteo por estado para el avistador. RPC: ninguna.

import Link from "next/link";

import { CompanyPageHeader } from "@/components/layout/CompanyPageHeader";
import { buttonVariants } from "@/components/ui/button";
import { SpotsMapLazy } from "@/features/map";
import { SpotCounts, toMapSpots } from "@/features/map/map-spots";
import { listSpots } from "@/features/spots/queries";
import { cn } from "@/lib/utils";

export default async function Page() {
  const spots = await listSpots();

  return (
    <main className="space-y-6">
      <CompanyPageHeader
        title="Mapa de focos de residuos"
        subtitle="Los focos marcados en verde ya fueron recogidos."
        action={
          <Link
            href="/avistador/reportar"
            className={cn(
              buttonVariants(),
              "rounded-full bg-gradient-to-r from-success to-success-dark px-5 font-semibold text-white shadow-[0_6px_16px_rgba(109,169,36,0.28)] hover:brightness-105",
            )}
          >
            + Reportar foco
          </Link>
        }
      />
      <div className="space-y-4 rounded-3xl bg-white p-5 shadow-[0_10px_30px_rgba(27,59,95,0.07)] ring-1 ring-[#D5E6F5]">
        <SpotCounts spots={spots} />
        <SpotsMapLazy spots={toMapSpots(spots)} />
      </div>
    </main>
  );
}
