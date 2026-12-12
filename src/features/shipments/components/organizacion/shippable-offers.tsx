"use client";

import Link from "next/link";
import { useActionState } from "react";

import { CardWaveBottom, PetBottleIllustration } from "@/components/brand/BottleIcons";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import type { OfferWithProgress } from "@/features/offers/queries";
import { shipBatchAction } from "@/features/shipments/actions";
import { initialActionResult } from "@/lib/action-result";
import { formatKg } from "@/lib/format";

export function ShippableOffers({ offers }: { offers: OfferWithProgress[] }) {
  const [state, formAction, pending] = useActionState(shipBatchAction, initialActionResult);

  return (
      <div className="space-y-4">
        {(state.error || state.message) && (
          <Alert variant={state.error ? "destructive" : "default"} className="rounded-2xl bg-white">
            <AlertDescription>{state.error ?? state.message}</AlertDescription>
          </Alert>
        )}
        {offers.length === 0 && (
          <div className="rounded-3xl bg-white p-8 text-center shadow-[0_10px_30px_rgba(27,59,95,0.06)] ring-1 ring-[#D5E6F5]">
            <p className="text-sm text-[#4C6B8A]">Aún no hay ofertas listas para enviar.</p>
          </div>
        )}
        <div className="grid gap-5 md:grid-cols-2">
          {offers.map((offer) => {
            // ship_batch (0005) exige revisar las entregas pendientes antes de enviar.
            const blocked = offer.pending_kg > 0;
            return (
            <article
              key={offer.id}
              className="flex flex-col justify-between overflow-hidden rounded-3xl bg-white shadow-[0_10px_30px_rgba(27,59,95,0.07)] ring-1 ring-[#D5E6F5]"
            >
              <div className="flex items-start gap-3 p-5 pb-3">
                <PetBottleIllustration presentation={offer.material.presentation} />
                <div className="min-w-0 flex-1 space-y-2.5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h3 className="text-base font-bold text-[#1B3B5F]">
                      {offer.material.category} · {offer.material.presentation}
                    </h3>
                    {blocked ? (
                      <span className="inline-flex shrink-0 items-center rounded-full bg-[#FFF4D6] px-3 py-1 text-xs font-semibold text-[#7A5300]">
                        Entregas por revisar
                      </span>
                    ) : (
                      <span className="inline-flex shrink-0 items-center rounded-full bg-[#EAF6DC] px-3 py-1 text-xs font-semibold text-[#2A5B10]">
                        Lista para envío
                      </span>
                    )}
                  </div>
                  <p className="break-words text-sm font-medium text-[#385778]">
                    {offer.company.company_name ?? offer.company.full_name}
                  </p>
                  <p className="text-sm text-[#4C6B8A]">
                    <strong className="font-semibold text-[#1B3B5F]">
                      {formatKg(offer.approved_kg)}
                    </strong>{" "}
                    aprobados de {formatKg(offer.quantity_kg)} pedidos
                  </p>
                  {blocked ? (
                    <p className="text-sm text-[#4C6B8A]">
                      Quedan {formatKg(offer.pending_kg)} en entregas pendientes. Revísalas antes de enviar
                      el lote.{" "}
                      <Link href="/organizacion/entregas" className="font-semibold text-[#257BC0] underline">
                        Revisar entregas
                      </Link>
                    </p>
                  ) : (
                    <div className="pt-1">
                      <form action={formAction}>
                        <input type="hidden" name="offer_id" value={offer.id} />
                        <Button
                          type="submit"
                          disabled={pending}
                          className="rounded-full bg-[#257BC0] px-5 font-semibold text-white hover:bg-[#1E69A8]"
                        >
                          Enviar lote →
                        </Button>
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
