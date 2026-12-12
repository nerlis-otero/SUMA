// Envío de lotes con el peso aprobado y consulta del QR de los lotes enviados.

import Link from "next/link";

import { CardWaveBottom } from "@/components/brand/BottleIcons";
import { CompanyPageHeader } from "@/components/layout/CompanyPageHeader";
import { BatchQr } from "@/features/shipments/components/batch-qr";
import { ShippableOffers } from "@/features/shipments/components/organizacion/shippable-offers";
import { listOrgShipments, listShippableOffers } from "@/features/shipments/queries";
import { formatKg, SHIPMENT_STATUS_LABELS } from "@/lib/format";
import { cn } from "@/lib/utils";

export default async function Page() {
  const [offers, shipments] = await Promise.all([listShippableOffers(), listOrgShipments()]);

  return (
    <main className="space-y-6">
      <CompanyPageHeader
        title="Lotes"
        subtitle="Consolida las entregas aprobadas y genera el código QR de trazabilidad."
      />

      <section aria-labelledby="listas-para-enviar" className="space-y-4">
        <h2 id="listas-para-enviar" className="text-lg font-bold text-[#1B3B5F]">
          Listas para enviar
        </h2>
        <ShippableOffers offers={offers} />
      </section>

      <section aria-labelledby="lotes-enviados" className="space-y-4">
        <h2 id="lotes-enviados" className="text-lg font-bold text-[#1B3B5F]">
          Lotes enviados
        </h2>
        {shipments.length === 0 && (
          <div className="rounded-3xl bg-white p-8 text-center shadow-[0_10px_30px_rgba(27,59,95,0.06)] ring-1 ring-[#D5E6F5]">
            <p className="text-sm text-[#4C6B8A]">Aún no hay lotes enviados.</p>
          </div>
        )}
        <div className="suma-stagger grid gap-5 md:grid-cols-2">
          {shipments.map((shipment) => (
            <article
              key={shipment.id}
              className="flex flex-col justify-between overflow-hidden rounded-3xl bg-white shadow-[0_10px_30px_rgba(27,59,95,0.07)] ring-1 ring-[#D5E6F5]"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 p-5 pb-3">
                <div className="space-y-3">
                  <Link
                    href={`/lote/${encodeURIComponent(shipment.code)}`}
                    className="inline-flex min-h-10 items-center font-mono text-base font-bold text-[#1B3B5F] underline decoration-[#257BC0]/50 underline-offset-4 hover:text-[#257BC0]"
                  >
                    {shipment.code}
                  </Link>
                  <p className="text-sm font-semibold text-[#385778]">
                    {formatKg(shipment.total_kg)}
                  </p>
                  <span
                    className={cn(
                      "inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold",
                      shipment.status === "recibido"
                        ? "bg-[#EAF6DC] text-[#2A5B10]"
                        : "bg-[#E3F1FC] text-[#257BC0]",
                    )}
                  >
                    {SHIPMENT_STATUS_LABELS[shipment.status]}
                  </span>
                  <div>
                    <Link
                      href={`/lote/${encodeURIComponent(shipment.code)}`}
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-[#EEF6FD] px-4 py-1 text-sm font-semibold text-[#257BC0] ring-1 ring-[#D5E6F5] transition-colors hover:bg-[#257BC0] hover:text-white"
                    >
                      Ver trazabilidad →
                    </Link>
                  </div>
                </div>
                <div className="rounded-2xl bg-[#F5FAFF] p-2.5 ring-1 ring-[#D5E6F5]">
                  <BatchQr code={shipment.code} />
                </div>
              </div>
              <CardWaveBottom variant={shipment.status === "recibido" ? "green" : "ocean"} />
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
