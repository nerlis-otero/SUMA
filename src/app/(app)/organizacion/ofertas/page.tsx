// Ofertas pendientes que la organización puede aceptar y avance de las aceptadas.

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AvailableOffers } from "@/features/offers/components/organizacion/available-offers";
import { listAvailableOffers, listOrgOffers } from "@/features/offers/queries";
import { formatKg, OFFER_STATUS_LABELS } from "@/lib/format";

export default async function Page() {
  const [availableOffers, orgOffers] = await Promise.all([
    listAvailableOffers(),
    listOrgOffers(),
  ]);

  return (
    <main className="space-y-6">
      <h1 className="text-2xl font-semibold">Ofertas</h1>
      <section aria-labelledby="disponibles" className="space-y-3">
        <h2 id="disponibles" className="text-lg font-semibold">Disponibles</h2>
        <AvailableOffers offers={availableOffers} />
      </section>
      <section aria-labelledby="mis-ofertas" className="space-y-3">
        <h2 id="mis-ofertas" className="text-lg font-semibold">Mis ofertas</h2>
        {orgOffers.length === 0 && (
          <p className="text-sm text-muted-foreground">Aún no hay ofertas aceptadas.</p>
        )}
        <div className="grid gap-3 sm:grid-cols-2">
          {orgOffers.map((offer) => (
            <Card key={offer.id}>
              <CardHeader>
                <CardTitle>{offer.material.category} · {offer.material.presentation}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Badge variant="outline">{OFFER_STATUS_LABELS[offer.status]}</Badge>
                <p className="text-sm">
                  {formatKg(offer.approved_kg)} aprobados de {formatKg(offer.quantity_kg)} pedidos
                </p>
                <progress
                  aria-label="Avance de kilogramos aprobados"
                  value={Math.min(offer.approved_kg, offer.quantity_kg)}
                  max={offer.quantity_kg}
                  className="block h-2 w-full accent-primary"
                />
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </main>
  );
}
