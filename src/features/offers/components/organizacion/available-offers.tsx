"use client";

import { useActionState } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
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

export function AvailableOffers({ offers }: { offers: Offer[] }) {
  const [state, formAction, pending] = useActionState(acceptOfferAction, initialActionResult);

  return (
    <div className="space-y-3">
      {(state.error || state.message) && (
        <Alert variant={state.error ? "destructive" : "default"}>
          <AlertDescription>{state.error ?? state.message}</AlertDescription>
        </Alert>
      )}
      {offers.length === 0 && (
        <p className="text-sm text-muted-foreground">Aún no hay ofertas disponibles.</p>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        {offers.map((offer) => (
          <Card key={offer.id}>
            <CardHeader>
              <CardTitle>{offer.material.category} · {offer.material.presentation}</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="grid grid-cols-[auto_1fr] items-start gap-x-3 gap-y-1 text-sm">
                <dt className="text-muted-foreground">Estado</dt>
                <dd><Badge variant="outline">{MATERIAL_CONDITION_LABELS[offer.material_condition]}</Badge></dd>
                <dt className="text-muted-foreground">Cantidad</dt>
                <dd>{formatKg(offer.quantity_kg)}</dd>
                <dt className="text-muted-foreground">Precio por kg</dt>
                <dd>{formatCOP(offer.price_per_kg)}</dd>
                <dt className="text-muted-foreground">Valor total</dt>
                <dd>{formatCOP(offer.total_value)}</dd>
                <dt className="text-muted-foreground">Plazo</dt>
                <dd>{offer.expires_at ? formatDeadline(offer.expires_at) : "Sin plazo"}</dd>
                <dt className="text-muted-foreground">Empresa</dt>
                <dd className="break-words">{offer.company.company_name ?? offer.company.full_name}</dd>
              </dl>
            </CardContent>
            <CardFooter className="mt-auto">
              <form action={formAction}>
                <input type="hidden" name="offer_id" value={offer.id} />
                <Button type="submit" disabled={pending}>Aceptar</Button>
              </form>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
