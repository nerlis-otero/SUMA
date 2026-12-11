// Envío de lotes con el peso aprobado y consulta del QR de los lotes enviados.

import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BatchQr } from "@/features/shipments/components/batch-qr";
import { ShippableOffers } from "@/features/shipments/components/organizacion/shippable-offers";
import { listOrgShipments, listShippableOffers } from "@/features/shipments/queries";
import { formatKg, SHIPMENT_STATUS_LABELS } from "@/lib/format";

export default async function Page() {
  const [offers, shipments] = await Promise.all([listShippableOffers(), listOrgShipments()]);

  return (
    <main className="space-y-6">
      <h1 className="text-2xl font-semibold">Lotes</h1>
      <section aria-labelledby="listas-para-enviar" className="space-y-3">
        <h2 id="listas-para-enviar" className="text-lg font-semibold">Listas para enviar</h2>
        <ShippableOffers offers={offers} />
      </section>
      <section aria-labelledby="lotes-enviados" className="space-y-3">
        <h2 id="lotes-enviados" className="text-lg font-semibold">Lotes enviados</h2>
        {shipments.length === 0 && (
          <p className="text-sm text-muted-foreground">Aún no hay lotes enviados.</p>
        )}
        <div className="grid gap-3 sm:grid-cols-2">
          {shipments.map((shipment) => (
            <Card key={shipment.id}>
              <CardHeader>
                <CardTitle>
                  <Link
                    href={`/lote/${encodeURIComponent(shipment.code)}`}
                    className="underline underline-offset-4"
                  >
                    {shipment.code}
                  </Link>
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-2">
                  <p>{formatKg(shipment.total_kg)}</p>
                  <Badge variant="outline">{SHIPMENT_STATUS_LABELS[shipment.status]}</Badge>
                </div>
                <BatchQr code={shipment.code} />
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </main>
  );
}
