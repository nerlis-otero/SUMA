// Lotes enviados a la empresa y confirmacion de recepcion. RPC: confirm_receipt.

import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BatchQr } from "@/features/shipments/components/batch-qr";
import { ConfirmReceiptForm } from "@/features/shipments/components/empresa/confirm-receipt-form";
import { listCompanyShipments } from "@/features/shipments/queries";
import { formatDate, formatKg, SHIPMENT_STATUS_LABELS } from "@/lib/format";

export default async function Page() {
  const shipments = await listCompanyShipments();

  return (
    <main className="space-y-4">
      <h1 className="text-2xl font-semibold">Lotes recibidos</h1>
      {shipments.length === 0 ? (
        <p className="text-muted-foreground">Aun no hay lotes</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {shipments.map((s) => (
            <Card key={s.id}>
              <CardHeader>
                <CardTitle className="flex items-center justify-between gap-2">
                  <span>{s.code}</span>
                  <Badge>{SHIPMENT_STATUS_LABELS[s.status]}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex flex-wrap items-start gap-4">
                  <BatchQr code={s.code} size={96} />
                  <dl className="grid grid-cols-2 gap-1">
                    <dt className="text-muted-foreground">Organizacion</dt>
                    <dd>{s.organization.name}</dd>
                    <dt className="text-muted-foreground">Kg enviados</dt>
                    <dd>{formatKg(s.total_kg)}</dd>
                    <dt className="text-muted-foreground">Enviado</dt>
                    <dd>{formatDate(s.shipped_at)}</dd>
                    <dt className="text-muted-foreground">Recibido</dt>
                    <dd>
                      {s.received_at
                        ? `${formatDate(s.received_at)}${s.received_kg !== null ? ` (${formatKg(s.received_kg)})` : ""}`
                        : "Pendiente"}
                    </dd>
                  </dl>
                </div>
                <Link href={`/lote/${s.code}`} className="underline">
                  Ver trazabilidad
                </Link>
                {s.status === "enviado" ? (
                  <ConfirmReceiptForm shipmentId={s.id} />
                ) : null}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </main>
  );
}
