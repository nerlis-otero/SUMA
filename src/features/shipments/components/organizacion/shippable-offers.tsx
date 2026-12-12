"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";

import { CardWaveBottom, PetBottleIllustration } from "@/components/brand/BottleIcons";
import { ConfirmSubmit } from "@/components/feedback/ConfirmSubmit";
import { EmptyState } from "@/components/feedback/EmptyState";
import { Alert, AlertDescription } from "@/components/ui/alert";
import type { OfferWithProgress } from "@/features/offers/queries";
import { shipBatchAction } from "@/features/shipments/actions";
import { initialActionResult } from "@/lib/action-result";
import { formatKg } from "@/lib/format";

export function ShippableOffers({ offers }: { offers: OfferWithProgress[] }) {
  const [state, formAction, pending] = useActionState(shipBatchAction, initialActionResult);
  const [activeId, setActiveId] = useState<string | null>(null);
  const statusRef = useRef<HTMLDivElement>(null);

  // El mensaje trae el codigo del lote: se lleva a la vista al terminar.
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
            title="Aún no hay ofertas listas para enviar"
            description="Cuando los kg aprobados completen una oferta, podrás enviar el lote con código QR desde aquí."
          />
        )}
        <div className="suma-stagger grid gap-5 md:grid-cols-2">
          {offers.map((offer) => {
            // ship_batch (0005) exige revisar las entregas pendientes antes de enviar.
            const blocked = offer.pending_kg > 0;
            return (
            <article
              key={offer.id}
              className="flex flex-col justify-between overflow-hidden rounded-3xl bg-white shadow-[0_10px_30px_rgba(27,59,95,0.07)] ring-1 ring-border"
            >
              <div className="flex items-start gap-3 p-5 pb-3">
                <PetBottleIllustration presentation={offer.material.presentation} />
                <div className="min-w-0 flex-1 space-y-2.5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h3 className="text-base font-bold text-foreground">
                      {offer.material.category} · {offer.material.presentation}
                    </h3>
                    {blocked ? (
                      <span className="inline-flex shrink-0 items-center rounded-full bg-[#FFF4D6] px-3 py-1 text-xs font-semibold text-[#7A5300]">
                        Entregas por revisar
                      </span>
                    ) : (
                      <span className="inline-flex shrink-0 items-center rounded-full bg-accent px-3 py-1 text-xs font-semibold text-[#2A5B10]">
                        Lista para envío
                      </span>
                    )}
                  </div>
                  <p className="break-words text-sm font-medium text-[#385778]">
                    {offer.company.company_name ?? offer.company.full_name}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    <strong className="font-semibold text-foreground">
                      {formatKg(offer.approved_kg)}
                    </strong>{" "}
                    aprobados de {formatKg(offer.quantity_kg)} pedidos
                  </p>
                  {blocked ? (
                    <p className="text-sm text-muted-foreground">
                      Quedan {formatKg(offer.pending_kg)} en entregas pendientes. Revísalas antes de enviar
                      el lote.{" "}
                      <Link href="/organizacion/entregas" className="font-semibold text-primary underline">
                        Revisar entregas
                      </Link>
                    </p>
                  ) : (
                    <div className="pt-1">
                      <form action={formAction} onSubmit={() => setActiveId(offer.id)}>
                        <input type="hidden" name="offer_id" value={offer.id} />
                        <ConfirmSubmit
                          variant="brand"
                          className="rounded-full"
                          disabled={pending}
                          pending={pending && activeId === offer.id}
                          pendingLabel="Enviando lote…"
                          title={`¿Enviar el lote de ${formatKg(offer.approved_kg)}?`}
                          description={`Se genera el código QR para ${offer.company.company_name ?? offer.company.full_name}. Después del envío ya no se pueden asignar rutas ni aprobar entregas en esta oferta.`}
                          confirmLabel="Enviar lote"
                        >
                          Enviar lote
                        </ConfirmSubmit>
                      </form>
                    </div>
                  )}
                </div>
              </div>
              <CardWaveBottom variant="green" />
            </article>
          );
        })}
      </div>
    </div>
  );
}
