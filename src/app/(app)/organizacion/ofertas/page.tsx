// Ofertas pendientes que la organización puede aceptar y avance de las aceptadas.


import { CardWaveBottom, PetBottleIllustration } from "@/components/brand/BottleIcons";
import { EmptyState } from "@/components/feedback/EmptyState";
import { CompanyPageHeader } from "@/components/layout/CompanyPageHeader";
import { AvailableOffers } from "@/features/offers/components/organizacion/available-offers";
import { listAvailableOffers, listOrgOffers } from "@/features/offers/queries";
import { formatKg, OFFER_STATUS_LABELS } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Enums } from "@/types/database";

function OrgOfferBadge({ status }: { status: Enums<"offer_status"> }) {
  const styles: Record<Enums<"offer_status">, string> = {
    en_proceso: "bg-[#E3F1FC] text-primary",
    completada: "bg-accent text-[#2A5B10]",
    pendiente: "bg-[#FFF6DF] text-[#8E5B00]",
    cancelada: "bg-[#FEECEC] text-[#B42318]",
  };
  return (
    <span className={cn("inline-flex shrink-0 items-center rounded-full px-3 py-1 text-xs font-semibold", styles[status])}>
      {OFFER_STATUS_LABELS[status]}
    </span>
  );
}

export default async function Page() {
  const [availableOffers, orgOffers] = await Promise.all([
    listAvailableOffers(),
    listOrgOffers(),
  ]);

  return (
    <main className="space-y-6">
      <div className="relative">
        <CompanyPageHeader title="Ofertas" />
        {/* Detalle decorativo costero en escritorio */}
        <div className="pointer-events-none absolute -top-2 right-4 hidden opacity-85 md:block" aria-hidden="true">
          <PetBottleIllustration presentation="Cristal suelto" />
        </div>
      </div>

      <section aria-labelledby="disponibles" className="space-y-4">
        <div className="flex items-center gap-2">
          <svg viewBox="0 0 20 20" fill="none" className="size-5 text-foreground" aria-hidden="true">
            <rect x="2.5" y="6" width="15" height="10.5" rx="2" fill="#1B3B5F" fillOpacity="0.12" stroke="#1B3B5F" strokeWidth="1.6" />
            <path d="M7 6V4.5C7 3.7 7.7 3 8.5 3H11.5C12.3 3 13 3.7 13 4.5V6" stroke="#1B3B5F" strokeWidth="1.6" />
          </svg>
          <h2 id="disponibles" className="text-lg font-bold text-foreground">
            Disponibles
          </h2>
        </div>
        <AvailableOffers offers={availableOffers} />
      </section>

      <section aria-labelledby="mis-ofertas" className="space-y-4">
        <div className="flex items-center gap-2">
          <svg viewBox="0 0 20 20" fill="none" className="size-5 text-primary" aria-hidden="true">
            <circle cx="10" cy="10" r="7.5" stroke="currentColor" strokeWidth="1.6" />
            <path d="M6.8 10.2L9 12.4L13.5 7.8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <h2 id="mis-ofertas" className="text-lg font-bold text-foreground">
            Mis ofertas
          </h2>
        </div>
        {orgOffers.length === 0 ? (
          <EmptyState
            title="Aún no hay ofertas aceptadas"
            description="Acepta una oferta disponible y podrás asignar rutas de recolección a tus recicladores."
          />
        ) : (
          <div className="suma-stagger grid gap-5 md:grid-cols-2">
            {orgOffers.map((offer) => {
              const pct =
                offer.quantity_kg > 0
                  ? Math.min(100, (offer.approved_kg / offer.quantity_kg) * 100)
                  : 0;
              return (
                <article
                  key={offer.id}
                  className="flex flex-col justify-between overflow-hidden rounded-3xl bg-white shadow-[0_10px_30px_rgba(27,59,95,0.07)] ring-1 ring-border"
                >
                  <div className="flex items-start gap-3 p-5 pb-3">
                    <PetBottleIllustration presentation={offer.material.presentation} />
                    <div className="min-w-0 flex-1 space-y-3">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <h3 className="text-base font-bold text-foreground">
                          {offer.material.category} · {offer.material.presentation}
                        </h3>
                        <OrgOfferBadge status={offer.status} />
                      </div>
                      <p className="text-sm text-muted-foreground">
                        <strong className="font-semibold text-foreground">
                          {formatKg(offer.approved_kg)}
                        </strong>{" "}
                        aprobados de {formatKg(offer.quantity_kg)} pedidos
                      </p>
                      <div
                        role="progressbar"
                        aria-label="Avance de kilogramos aprobados"
                        aria-valuenow={Math.min(offer.approved_kg, offer.quantity_kg)}
                        aria-valuemin={0}
                        aria-valuemax={offer.quantity_kg}
                        className="h-2.5 w-full overflow-hidden rounded-full bg-[#E6EFF8]"
                      >
                        <div
                          className="suma-grow-x h-full rounded-full bg-gradient-to-r from-[#257BC0] to-[#82BE37]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                  <CardWaveBottom variant={offer.status === "completada" ? "green" : "ocean"} />
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
