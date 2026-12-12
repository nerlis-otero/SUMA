"use client";

import { useActionState, useEffect, useRef, useState } from "react";


import { CardWaveBottom, PetBottleIllustration } from "@/components/brand/BottleIcons";
import { ConfirmSubmit } from "@/components/feedback/ConfirmSubmit";
import { EmptyState } from "@/components/feedback/EmptyState";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { acceptOfferAction } from "@/features/offers/actions";
import type { Offer } from "@/features/offers/queries";
import { initialActionResult } from "@/lib/action-result";
import { formatCOP, formatDate, formatKg, MATERIAL_CONDITION_LABELS } from "@/lib/format";

const colombiaCalendar = new Intl.DateTimeFormat("es-CO", {
  timeZone: "America/Bogota",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

function formatDeadline(iso: string) {
  // El plazo vence al final del día en Colombia.
  const parts = colombiaCalendar.formatToParts(new Date(iso));
  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  const day = parts.find((part) => part.type === "day")?.value;
  return formatDate(`${year}-${month}-${day}T12:00:00`);
}

function OfferRowIcon({ kind }: { kind: "condition" | "weight" | "price" | "total" | "date" | "company" }) {
  if (kind === "condition") {
    return (
      <svg viewBox="0 0 16 16" fill="none" className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true">
        <path d="M5 5.5C5 3.8 6.3 2.5 8 2.5C9.7 2.5 11 3.8 11 5.5" stroke="currentColor" strokeWidth="1.4" />
        <path d="M3.2 5.5H12.8L13.8 13.5H2.2L3.2 5.5Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
      </svg>
    );
  }
  if (kind === "weight") {
    return (
      <svg viewBox="0 0 16 16" fill="none" className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true">
        <path d="M3 5.2L8 2.5L13 5.2V10.8L8 13.5L3 10.8V5.2Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M3 5.2L8 8L13 5.2M8 8V13.5" stroke="currentColor" strokeWidth="1.3" />
      </svg>
    );
  }
  if (kind === "price") {
    return (
      <svg viewBox="0 0 16 16" fill="none" className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true">
        <path
          d="M2.8 8.3V3.8C2.8 3.2 3.2 2.8 3.8 2.8H8.3L13.2 7.7L8.7 12.2L2.8 8.3Z"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <circle cx="5.6" cy="5.6" r="0.9" fill="currentColor" />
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
      <rect x="3" y="2.5" width="10" height="11" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
      <path d="M5.5 5.5H7.2M8.8 5.5H10.5M5.5 8H7.2M8.8 8H10.5M6.8 13.5V10.8H9.2V13.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

export function AvailableOffers({ offers }: { offers: Offer[] }) {
  const [state, formAction, pending] = useActionState(acceptOfferAction, initialActionResult);
  const [activeId, setActiveId] = useState<string | null>(null);
  const statusRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!state.error && !state.message) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    statusRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "nearest" });
  }, [state]);

  return (
    <div className="space-y-4">
      <div ref={statusRef} aria-live="polite" className="scroll-mt-24">
        {(state.error || state.message) && (
          <Alert variant={state.error ? "destructive" : "default"} className="rounded-2xl bg-white">
            <AlertDescription>{state.error ?? state.message}</AlertDescription>
          </Alert>
        )}
      </div>
      {offers.length === 0 && (
        <EmptyState
          title="Aún no hay ofertas disponibles"
          description="Cuando una empresa publique una oferta de material, aparecerá aquí con su precio por kg y plazo."
        />
      )}
      <div className="suma-stagger grid gap-5 md:grid-cols-2">
        {offers.map((offer) => (
          <article
            key={offer.id}
            className="flex flex-col justify-between overflow-hidden rounded-3xl bg-white shadow-[0_10px_30px_rgba(27,59,95,0.07)] ring-1 ring-border"
          >
            <div className="space-y-4 p-5 pb-3">
              <div className="flex items-start gap-3">
                <PetBottleIllustration presentation={offer.material.presentation} />
                <div className="min-w-0 flex-1 space-y-2.5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h3 className="text-base font-bold leading-snug text-foreground">
                      {offer.material.category} · {offer.material.presentation}
                    </h3>
                    <span className="inline-flex shrink-0 items-center rounded-full bg-accent px-3 py-1 text-xs font-semibold text-[#2A5B10]">
                      Disponible
                    </span>
                  </div>

                  <dl className="space-y-1.5 text-sm">
                    <div className="flex items-center justify-between gap-2">
                      <dt className="flex items-center gap-1.5 text-muted-foreground">
                        <OfferRowIcon kind="condition" />
                        Estado:
                      </dt>
                      <dd>
                        <span className="inline-block rounded-full bg-secondary px-2.5 py-0.5 text-xs font-semibold text-primary">
                          {MATERIAL_CONDITION_LABELS[offer.material_condition]}
                        </span>
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <dt className="flex items-center gap-1.5 text-muted-foreground">
                        <OfferRowIcon kind="weight" />
                        Cantidad:
                      </dt>
                      <dd className="font-semibold text-foreground">
                        {formatKg(offer.quantity_kg)}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <dt className="flex items-center gap-1.5 text-muted-foreground">
                        <OfferRowIcon kind="price" />
                        Precio por kg:
                      </dt>
                      <dd className="font-semibold text-foreground">
                        {formatCOP(offer.price_per_kg)}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <dt className="flex items-center gap-1.5 text-muted-foreground">
                        <OfferRowIcon kind="total" />
                        Valor total:
                      </dt>
                      <dd className="font-semibold text-foreground">
                        {formatCOP(offer.total_value)}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <dt className="flex items-center gap-1.5 text-muted-foreground">
                        <OfferRowIcon kind="date" />
                        Plazo:
                      </dt>
                      <dd className="font-medium text-foreground">
                        {offer.expires_at ? formatDeadline(offer.expires_at) : "Sin plazo"}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <dt className="flex items-center gap-1.5 text-muted-foreground">
                        <OfferRowIcon kind="company" />
                        Empresa:
                      </dt>
                      <dd className="truncate font-medium text-foreground">
                        {offer.company.company_name ?? offer.company.full_name}
                      </dd>
                    </div>
                  </dl>

                  <p className="rounded-2xl bg-secondary px-3 py-2.5 text-sm font-semibold text-success">
                    Paga {formatCOP(offer.total_value)} a las recicladoras de la ruta
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                <form action={formAction} onSubmit={() => setActiveId(offer.id)}>
                  <input type="hidden" name="offer_id" value={offer.id} />
                  <ConfirmSubmit
                    variant="brand"
                    className="rounded-full"
                    disabled={pending}
                    pending={pending && activeId === offer.id}
                    pendingLabel="Aceptando…"
                    title="¿Aceptar esta oferta?"
                    description={`${formatKg(offer.quantity_kg)} de ${offer.material.category} · ${offer.material.presentation} para ${offer.company.company_name ?? offer.company.full_name}. Tu organización se compromete a reunir el material; la oferta no se puede liberar después.`}
                    confirmLabel="Aceptar oferta"
                  >
                    Aceptar oferta
                  </ConfirmSubmit>
                </form>
                <svg viewBox="0 0 36 28" fill="none" className="h-6 w-8 text-[#9CD259]" aria-hidden="true">
                  <path d="M6 24C6 15 12 9 21 9C21 18 15 24 6 24Z" fill="currentColor" fillOpacity="0.55" />
                  <path d="M22 24C22 18 26 14 32 14C32 20 28 24 22 24Z" fill="#7EC034" fillOpacity="0.6" />
                </svg>
              </div>
            </div>
            <CardWaveBottom variant="green" />
          </article>
        ))}
      </div>
    </div>
  );
}
