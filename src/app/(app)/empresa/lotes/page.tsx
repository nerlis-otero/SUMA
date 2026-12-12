// Lotes enviados a la empresa y confirmacion de recepcion. RPC: confirm_receipt.

import Link from "next/link";


import { CardWaveBottom } from "@/components/brand/BottleIcons";
import { EmptyState } from "@/components/feedback/EmptyState";
import { CompanyPageHeader } from "@/components/layout/CompanyPageHeader";
import { Badge } from "@/components/ui/badge";
import { BatchQr } from "@/features/shipments/components/batch-qr";
import { ConfirmReceiptForm } from "@/features/shipments/components/empresa/confirm-receipt-form";
import { listCompanyShipments } from "@/features/shipments/queries";
import { formatDate, formatKg, SHIPMENT_STATUS_LABELS } from "@/lib/format";

export default async function Page() {
  const shipments = await listCompanyShipments();

  return (
    <main className="space-y-6">
      <CompanyPageHeader
        title="Lotes recibidos"
        subtitle="Verifica la trazabilidad por QR y confirma la recepción del material en planta."
        action={
          <Link
            href="/empresa/reporte"
            className="inline-flex min-h-11 items-center rounded-full bg-success px-5 text-sm font-semibold text-white shadow-xs hover:bg-success-dark"
          >
            Informe REP
          </Link>
        }
      />

      {shipments.length === 0 ? (
        <EmptyState
          title="Aún no hay lotes enviados"
          description="Cuando una organización despache un lote de una de tus ofertas, aparecerá aquí con su QR para verificar la trazabilidad y confirmar la recepción."
        />
      ) : (
        <div className="suma-stagger grid gap-5 md:grid-cols-2">
          {shipments.map((s) => (
            <article
              key={s.id}
              className="flex flex-col justify-between overflow-hidden rounded-3xl bg-white shadow-[0_10px_30px_rgba(27,59,95,0.07)] ring-1 ring-border"
            >
              <div className="space-y-4 p-5 pb-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-base font-bold text-foreground">
                    {s.code}
                  </span>
                  <Badge
                    className={
                      s.status === "recibido"
                        ? "bg-accent text-[#2A5B10]"
                        : "bg-[#E3F1FC] text-primary"
                    }
                  >
                    {SHIPMENT_STATUS_LABELS[s.status]}
                  </Badge>
                </div>

                <div className="flex flex-wrap items-start gap-4">
                  <div className="rounded-2xl bg-[#F5FAFF] p-2.5 ring-1 ring-border">
                    <BatchQr code={s.code} size={96} />
                  </div>
                  <dl className="min-w-0 flex-1 space-y-1.5 text-sm">
                    <div className="flex justify-between gap-2">
                      <dt className="text-muted-foreground">Organización:</dt>
                      <dd className="min-w-0 truncate font-semibold text-foreground">
                        {s.organization.name}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-muted-foreground">Kg enviados:</dt>
                      <dd className="font-semibold text-foreground">
                        {formatKg(s.total_kg)}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-muted-foreground">Enviado:</dt>
                      <dd className="font-medium text-foreground">
                        {formatDate(s.shipped_at)}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-muted-foreground">Recibido:</dt>
                      <dd className="font-medium text-foreground">
                        {s.received_at
                          ? `${formatDate(s.received_at)}${s.received_kg !== null ? ` (${formatKg(s.received_kg)})` : ""}`
                          : "Pendiente"}
                      </dd>
                    </div>
                  </dl>
                </div>

                {s.status === "enviado" ? (
                  <div className="rounded-2xl bg-[#F5FAFF] p-3.5 ring-1 ring-border">
                    <ConfirmReceiptForm shipmentId={s.id} code={s.code} totalKg={s.total_kg} />
                  </div>
                ) : null}

                <div className="flex justify-end">
                  <Link
                    href={`/lote/${s.code}`}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-[#EEF6FD] px-4 text-sm font-semibold text-primary ring-1 ring-border transition-colors hover:bg-primary hover:text-white"
                  >
                    Ver trazabilidad →
                  </Link>
                </div>
              </div>
              <CardWaveBottom variant={s.status === "recibido" ? "green" : "ocean"} />
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
