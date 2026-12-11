// Ofertas publicadas por la empresa y su avance (offer_progress). RPC: ninguna.

import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CancelOfferForm } from "@/features/offers/components/empresa/cancel-offer-form";
import { listCompanyOffers } from "@/features/offers/queries";
import {
  formatCOP,
  formatDate,
  formatKg,
  OFFER_STATUS_LABELS,
} from "@/lib/format";
import { cn } from "@/lib/utils";

export default async function Page() {
  const offers = await listCompanyOffers();

  return (
    <main className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-2xl font-semibold">Mis ofertas</h1>
        <Link href="/empresa/ofertas/nueva" className={cn(buttonVariants())}>
          Nueva oferta
        </Link>
      </div>
      {offers.length === 0 ? (
        <p className="text-muted-foreground">Aun no hay ofertas</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {offers.map((offer) => {
            const pct =
              offer.quantity_kg > 0
                ? Math.min(100, (offer.approved_kg / offer.quantity_kg) * 100)
                : 0;
            return (
              <Card key={offer.id}>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between gap-2">
                    <span>
                      {offer.material.category} - {offer.material.presentation}
                    </span>
                    <Badge>{OFFER_STATUS_LABELS[offer.status]}</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <dl className="grid grid-cols-2 gap-1">
                    <dt className="text-muted-foreground">Pedidos</dt>
                    <dd>{formatKg(offer.quantity_kg)}</dd>
                    <dt className="text-muted-foreground">Precio por kg</dt>
                    <dd>{formatCOP(offer.price_per_kg)}</dd>
                    <dt className="text-muted-foreground">Valor total</dt>
                    <dd>{formatCOP(offer.total_value)}</dd>
                    <dt className="text-muted-foreground">Plazo</dt>
                    <dd>{offer.expires_at ? formatDate(offer.expires_at) : "Sin plazo"}</dd>
                    <dt className="text-muted-foreground">Organizacion</dt>
                    <dd>{offer.accepted_by_org ? "Aceptada" : "Sin aceptar"}</dd>
                  </dl>
                  <div className="space-y-1">
                    <div className="flex justify-between">
                      <span>Avance</span>
                      <span>
                        {formatKg(offer.approved_kg)} / {formatKg(offer.quantity_kg)}
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded bg-muted">
                      <div className="h-full bg-primary" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                  {offer.status === "pendiente" ? (
                    <CancelOfferForm offerId={offer.id} />
                  ) : null}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </main>
  );
}
