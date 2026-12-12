// Ofertas publicadas por la empresa y su avance (offer_progress). RPC: ninguna.

import Link from "next/link";


import { CardWaveBottom, PetBottleIllustration } from "@/components/brand/BottleIcons";
import { EmptyState } from "@/components/feedback/EmptyState";
import { CompanyPageHeader } from "@/components/layout/CompanyPageHeader";
import { buttonVariants } from "@/components/ui/button";
import { CancelOfferForm } from "@/features/offers/components/empresa/cancel-offer-form";
import { listCompanyOffers } from "@/features/offers/queries";
import {
  formatCOP,
  formatDate,
  formatKg,
  OFFER_STATUS_LABELS,
} from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Enums } from "@/types/database";

function StatusPill({ status }: { status: Enums<"offer_status"> }) {
  const styles: Record<Enums<"offer_status">, string> = {
    en_proceso: "bg-[#E3F1FC] text-primary",
    completada: "bg-accent text-[#2A5B10]",
    pendiente: "bg-[#FFF6DF] text-[#8E5B00]",
    cancelada: "bg-[#FEECEC] text-[#B42318]",
  };

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold",
        styles[status],
      )}
    >
      {status === "completada" ? (
        <svg viewBox="0 0 16 16" fill="none" className="size-3.5" aria-hidden="true">
          <circle cx="8" cy="8" r="6.5" fill="#7EC034" />
          <path d="M5.2 8.2L7 10L10.8 6.2" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : status === "en_proceso" ? (
        <svg viewBox="0 0 16 16" fill="none" className="size-3.5" aria-hidden="true">
          <path d="M5.5 4.2L11.8 8L5.5 11.8V4.2Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      ) : null}
      {OFFER_STATUS_LABELS[status]}
    </span>
  );
}

function MetaIcon({ kind }: { kind: "weight" | "price" | "total" | "date" | "org" }) {
  if (kind === "weight") {
    return (
      <svg viewBox="0 0 16 16" fill="none" className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true">
        <path d="M5 5.5C5 3.8 6.3 2.5 8 2.5C9.7 2.5 11 3.8 11 5.5" stroke="currentColor" strokeWidth="1.4" />
        <path d="M3.2 5.5H12.8L13.8 13.5H2.2L3.2 5.5Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
      </svg>
    );
  }
  if (kind === "price") {
    return (
      <svg viewBox="0 0 16 16" fill="none" className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true">
        <path d="M8 2V14M10.8 4.8C10.8 3.9 9.6 3.3 8 3.3C6.4 3.3 5.2 4 5.2 5C5.2 6.2 6.5 6.6 8 7C9.6 7.4 11 7.9 11 9.2C11 10.3 9.7 11.2 8 11.2C6.3 11.2 5 10.5 5 9.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === "total") {
    return (
      <svg viewBox="0 0 16 16" fill="none" className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true">
        <rect x="2" y="3.8" width="12" height="8.4" rx="1.6" stroke="currentColor" strokeWidth="1.4" />
        <circle cx="8" cy="8" r="1.7" stroke="currentColor" strokeWidth="1.3" />
      </svg>
    );
  }
  if (kind === "date") {
    return (
      <svg viewBox="0 0 16 16" fill="none" className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true">
        <rect x="2.5" y="3.5" width="11" height="10" rx="1.6" stroke="currentColor" strokeWidth="1.4" />
        <path d="M2.5 6.8H13.5M5.5 2V4.2M10.5 2V4.2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 16 16" fill="none" className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true">
      <circle cx="8" cy="5.5" r="2.5" stroke="currentColor" strokeWidth="1.4" />
      <path d="M3.5 13.5C3.5 11.2 5.5 9.5 8 9.5C10.5 9.5 12.5 11.2 12.5 13.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

export default async function Page() {
  const offers = await listCompanyOffers();

  return (
    <main className="space-y-6">
      <CompanyPageHeader
        title="Mis ofertas"
        action={
          <Link
            href="/empresa/ofertas/nueva"
            className={cn(
              buttonVariants({ variant: "brand" }),
              "rounded-full",
            )}
          >
            + Nueva oferta
          </Link>
        }
      />

      {offers.length === 0 ? (
        <EmptyState
          title="Aún no has publicado ofertas"
          description="Crea tu primera oferta con material, kg y precio por kg para conectar con organizaciones recicladoras de Cartagena."
        >
          <Link
            href="/empresa/ofertas/nueva"
            className={cn(buttonVariants({ variant: "brand" }), "rounded-full")}
          >
            + Nueva oferta
          </Link>
        </EmptyState>
      ) : (
        <div className="suma-stagger grid gap-5 md:grid-cols-2">
          {offers.map((offer) => {
            const pct =
              offer.quantity_kg > 0
                ? Math.min(100, (offer.approved_kg / offer.quantity_kg) * 100)
                : 0;
            // El color dice el estado: verde solo cuando la oferta se completo.
            const completed = offer.status === "completada";

            return (
              <article
                key={offer.id}
                className="flex flex-col justify-between overflow-hidden rounded-3xl bg-white shadow-[0_10px_30px_rgba(27,59,95,0.07)] ring-1 ring-border"
              >
                <div className="space-y-4 p-5 pb-3">
                  <div className="flex items-start gap-3">
                    <PetBottleIllustration presentation={offer.material.presentation} />
                    <div className="min-w-0 flex-1 space-y-2.5">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <h2 className="text-base font-bold leading-snug text-foreground">
                          {offer.material.category} · {offer.material.presentation}
                        </h2>
                        <StatusPill status={offer.status} />
                      </div>

                      <dl className="space-y-1.5 text-sm">
                        <div className="flex items-center justify-between gap-2">
                          <dt className="flex items-center gap-1.5 text-muted-foreground">
                            <MetaIcon kind="weight" />
                            Peso pedido:
                          </dt>
                          <dd className="font-semibold text-foreground">
                            {formatKg(offer.quantity_kg)}
                          </dd>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <dt className="flex items-center gap-1.5 text-muted-foreground">
                            <MetaIcon kind="price" />
                            Precio por kg:
                          </dt>
                          <dd className="font-semibold text-foreground">
                            {formatCOP(offer.price_per_kg)}
                          </dd>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <dt className="flex items-center gap-1.5 text-muted-foreground">
                            <MetaIcon kind="total" />
                            Valor total:
                          </dt>
                          <dd className="font-semibold text-foreground">
                            {formatCOP(offer.total_value)}
                          </dd>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <dt className="flex items-center gap-1.5 text-muted-foreground">
                            <MetaIcon kind="date" />
                            Plazo:
                          </dt>
                          <dd className="font-medium text-foreground">
                            {offer.expires_at ? formatDate(offer.expires_at) : "Sin plazo"}
                          </dd>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <dt className="flex items-center gap-1.5 text-muted-foreground">
                            <MetaIcon kind="org" />
                            Organización:
                          </dt>
                          <dd className="min-w-0 truncate font-medium text-foreground">
                            {offer.organization?.name ?? "Sin aceptar"}
                          </dd>
                        </div>
                      </dl>
                    </div>
                  </div>

                  {/* Fila de avance + acción */}
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <span className="shrink-0 text-xs font-semibold text-foreground">
                      Avance:
                    </span>
                    <div
                      role="progressbar"
                      aria-label="Avance de kilogramos aprobados de la oferta"
                      aria-valuenow={Math.min(offer.approved_kg, offer.quantity_kg)}
                      aria-valuemin={0}
                      aria-valuemax={offer.quantity_kg}
                      aria-valuetext={`${formatKg(offer.approved_kg)} aprobados de ${formatKg(offer.quantity_kg)}`}
                      className="h-2.5 min-w-24 flex-1 overflow-hidden rounded-full bg-[#E6EFF8]"
                    >
                      <div
                        className={cn(
                          "suma-grow-x h-full rounded-full transition-all",
                          completed
                            ? "bg-gradient-to-r from-success to-success-dark"
                            : "bg-gradient-to-r from-primary to-brand",
                        )}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="shrink-0 text-xs font-medium text-muted-foreground">
                      {formatKg(offer.approved_kg)} / {formatKg(offer.quantity_kg)}
                    </span>
                    {offer.status === "pendiente" ? (
                      <CancelOfferForm
                        offerId={offer.id}
                        summary={`${formatKg(offer.quantity_kg)} de ${offer.material.category} · ${offer.material.presentation}`}
                      />
                    ) : offer.shipment ? (
                      <Link
                        href="/empresa/lotes"
                        className="inline-flex min-h-11 shrink-0 items-center rounded-full bg-[#EEF6FD] px-4 text-sm font-semibold text-primary ring-1 ring-border transition-colors hover:bg-primary hover:text-white"
                      >
                        Ver lote
                      </Link>
                    ) : null}
                  </div>
                </div>
                <CardWaveBottom
                  variant={completed ? "green" : "ocean"}
                />
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
