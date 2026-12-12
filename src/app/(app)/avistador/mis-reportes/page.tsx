// Reportes propios y opcion de cambiarse a reciclador. RPC: become_collector.

import Link from "next/link";


import { CardWaveBottom } from "@/components/brand/BottleIcons";
import { CompanyPageHeader } from "@/components/layout/CompanyPageHeader";
import { buttonVariants } from "@/components/ui/button";
import { BecomeCollectorCard } from "@/features/spots/components/become-collector-card";
import { listMySpots } from "@/features/spots/queries";
import { formatDate, SPOT_STATUS_LABELS } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Enums } from "@/types/database";

const SPOT_BADGE: Record<Enums<"spot_status">, string> = {
  reportado: "bg-[#FEECEC] text-[#B42318]",
  asignado: "bg-[#FFF6DF] text-[#8E5B00]",
  recogido: "bg-[#EAF6DC] text-[#2A5B10]",
};

export default async function Page() {
  const spots = await listMySpots();

  return (
    <main className="space-y-8">
      <CompanyPageHeader
        title="Mis reportes"
        subtitle="Haz seguimiento al estado de cada foco reportado en Cartagena."
        action={
          <Link
            href="/avistador/reportar"
            className={cn(
              buttonVariants(),
              "rounded-full bg-gradient-to-r from-success to-success-dark px-5 font-semibold text-white shadow-[0_6px_16px_rgba(109,169,36,0.28)] hover:brightness-105",
            )}
          >
            + Nuevo reporte
          </Link>
        }
      />

      {spots.length === 0 ? (
        <div className="rounded-3xl bg-white p-10 text-center shadow-[0_10px_30px_rgba(27,59,95,0.06)] ring-1 ring-[#D5E6F5]">
          <p className="text-base font-medium text-[#1B3B5F]">
            Aún no has reportado focos.
          </p>
          <p className="mt-1 text-sm text-[#4C6B8A]">
            Reporta plástico acumulado en playas, caños o comercios para que un reciclador lo recoja.
          </p>
        </div>
      ) : (
        <ul className="suma-stagger grid gap-4 md:grid-cols-2">
          {spots.map((spot) => (
            <li key={spot.id} className="min-w-0">
              <article className="flex h-full flex-col justify-between overflow-hidden rounded-3xl bg-white shadow-[0_10px_30px_rgba(27,59,95,0.07)] ring-1 ring-[#D5E6F5]">
                <div className="flex items-center gap-3 p-4 pb-3 sm:gap-3.5 sm:p-5">
                  {spot.photo_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={spot.photo_url}
                      alt={spot.title}
                      className="size-14 shrink-0 rounded-2xl object-cover ring-1 ring-[#D5E6F5] sm:size-16"
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="grid size-14 shrink-0 place-items-center rounded-2xl bg-[#EEF7FD] sm:size-16 text-[#257BC0] ring-1 ring-[#D5E6F5]"
                    >
                      <svg viewBox="0 0 24 24" fill="none" className="size-7">
                        <path
                          d="M12 20C12 20 18 14.5 18 9.5C18 6.2 15.3 3.5 12 3.5C8.7 3.5 6 6.2 6 9.5C6 14.5 12 20 12 20Z"
                          stroke="currentColor"
                          strokeWidth="1.8"
                        />
                        <circle cx="12" cy="9.5" r="2.2" fill="currentColor" />
                      </svg>
                    </span>
                  )}
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="line-clamp-2 text-base leading-snug font-bold break-words text-[#1B3B5F] sm:line-clamp-1">
                      {spot.title}
                    </p>
                    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#4C6B8A]">
                      {formatDate(spot.created_at)}
                      {/* En movil la etiqueta va bajo el titulo para no robarle ancho. */}
                      <span
                        className={cn(
                          "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold sm:hidden",
                          SPOT_BADGE[spot.status],
                        )}
                      >
                        {SPOT_STATUS_LABELS[spot.status]}
                      </span>
                    </p>
                  </div>
                  <span
                    className={cn(
                      "hidden shrink-0 items-center rounded-full px-3 py-1 text-xs font-semibold sm:inline-flex",
                      SPOT_BADGE[spot.status],
                    )}
                  >
                    {SPOT_STATUS_LABELS[spot.status]}
                  </span>
                </div>
                <CardWaveBottom variant={spot.status === "recogido" ? "green" : "ocean"} />
              </article>
            </li>
          ))}
        </ul>
      )}

      <BecomeCollectorCard />
    </main>
  );
}
