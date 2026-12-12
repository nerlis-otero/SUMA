// Lotes enviados a la empresa y confirmacion de recepcion. RPC: confirm_receipt.

import Link from "next/link";

import { CardWaveBottom } from "@/components/brand/BottleIcons";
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
      />

      {shipments.length === 0 ? (
        <div className="rounded-3xl bg-white p-10 text-center shadow-[0_10px_30px_rgba(27,59,95,0.06)] ring-1 ring-[#D5E6F5]">
          <p className="text-base font-medium text-[#1B3B5F]">
            Aún no hay lotes enviados.
          </p>
          <p className="mt-1 text-sm text-[#4C6B8A]">
            Cuando una organización despache un lote de una de tus ofertas, aparecerá aquí con su QR.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {shipments.map((s) => (
            <article
              key={s.id}
              className="flex flex-col justify-between overflow-hidden rounded-3xl bg-white shadow-[0_10px_30px_rgba(27,59,95,0.07)] ring-1 ring-[#D5E6F5]"
            >
              <div className="space-y-4 p-5 pb-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-base font-bold text-[#1B3B5F]">
                    {s.code}
                  </span>
                  <Badge
                    className={
                      s.status === "recibido"
                        ? "bg-[#EAF6DC] text-[#2A5B10]"
                        : "bg-[#E3F1FC] text-[#257BC0]"
                    }
                  >
                    {SHIPMENT_STATUS_LABELS[s.status]}
                  </Badge>
                </div>

                <div className="flex flex-wrap items-start gap-4">
                  <div className="rounded-2xl bg-[#F5FAFF] p-2.5 ring-1 ring-[#D5E6F5]">
                    <BatchQr code={s.code} size={96} />
                  </div>
                  <dl className="min-w-0 flex-1 space-y-1.5 text-sm">
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#4C6B8A]">Organización:</dt>
                      <dd className="truncate font-semibold text-[#1B3B5F]">
                        {s.organization.name}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#4C6B8A]">Kg enviados:</dt>
                      <dd className="font-semibold text-[#1B3B5F]">
                        {formatKg(s.total_kg)}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#4C6B8A]">Enviado:</dt>
                      <dd className="font-medium text-[#1B3B5F]">
                        {formatDate(s.shipped_at)}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#4C6B8A]">Recibido:</dt>
                      <dd className="font-medium text-[#1B3B5F]">
                        {s.received_at
                          ? `${formatDate(s.received_at)}${s.received_kg !== null ? ` (${formatKg(s.received_kg)})` : ""}`
                          : "Pendiente"}
                      </dd>
                    </div>
                  </dl>
                </div>

                {s.status === "enviado" ? (
                  <div className="rounded-2xl bg-[#F5FAFF] p-3.5 ring-1 ring-[#D5E6F5]">
                    <ConfirmReceiptForm shipmentId={s.id} />
                  </div>
                ) : null}

                <div className="flex justify-end">
                  <Link
                    href={`/lote/${s.code}`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF6FD] px-4 py-1.5 text-xs font-semibold text-[#257BC0] ring-1 ring-[#D5E6F5] transition-colors hover:bg-[#257BC0] hover:text-white"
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
