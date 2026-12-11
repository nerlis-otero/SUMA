"use client";

import { useActionState } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import type { OfferWithProgress } from "@/features/offers/queries";
import { shipBatchAction } from "@/features/shipments/actions";
import { initialActionResult } from "@/lib/action-result";
import { formatKg } from "@/lib/format";

export function ShippableOffers({ offers }: { offers: OfferWithProgress[] }) {
  const [state, formAction, pending] = useActionState(shipBatchAction, initialActionResult);

  return (
    <div className="space-y-3">
      {(state.error || state.message) && (
        <Alert variant={state.error ? "destructive" : "default"}>
          <AlertDescription>{state.error ?? state.message}</AlertDescription>
        </Alert>
      )}
      {offers.length === 0 && (
        <p className="text-sm text-muted-foreground">Aún no hay ofertas listas para enviar.</p>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        {offers.map((offer) => (
          <Card key={offer.id}>
            <CardHeader>
              <CardTitle>{offer.material.category} · {offer.material.presentation}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1">
              <p className="break-words">{offer.company.company_name ?? offer.company.full_name}</p>
              <p>{formatKg(offer.approved_kg)} aprobados de {formatKg(offer.quantity_kg)} pedidos</p>
            </CardContent>
            <CardFooter className="mt-auto">
              <form action={formAction}>
                <input type="hidden" name="offer_id" value={offer.id} />
                <Button type="submit" disabled={pending}>Enviar lote</Button>
              </form>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
