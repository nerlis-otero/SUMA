// Rutas y entregas del reciclador. RPC: ninguna.

import Link from "next/link";

import { CardWaveBottom, PetBottleIllustration } from "@/components/brand/BottleIcons";
import { CompanyPageHeader } from "@/components/layout/CompanyPageHeader";
import { buttonVariants } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { listMyCollections } from "@/features/collections/queries";
import { listMyRoutes } from "@/features/routes/queries";
import {
  formatCOP,
  formatDate,
  formatKg,
  MATERIAL_CONDITION_LABELS,
  REVIEW_STATUS_LABELS,
  ROUTE_STATUS_LABELS,
} from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Enums } from "@/types/database";

const REVIEW_BADGE: Record<Enums<"review_status">, string> = {
  pendiente: "bg-[#FFF6DF] text-[#8E5B00]",
  aprobada: "bg-[#EAF6DC] text-[#2A5B10]",
  rechazada: "bg-[#FEECEC] text-[#B42318]",
};

export default async function Page() {
  const [routes, collections] = await Promise.all([listMyRoutes(), listMyCollections()]);
  const sortedRoutes = routes.toSorted(
    (a, b) => Number(b.status === "asignada") - Number(a.status === "asignada"),
  );

  return (
    <main className="space-y-8">
      <CompanyPageHeader
        title="Mis rutas"
        subtitle="Consulta tus rutas asignadas y registra tus entregas con foto."
      />

      <section aria-labelledby="routes-heading" className="space-y-4">
        <h2 id="routes-heading" className="sr-only">
          Rutas asignadas
        </h2>
        {sortedRoutes.length === 0 ? (
          <div className="rounded-3xl bg-white p-10 text-center shadow-[0_10px_30px_rgba(27,59,95,0.06)] ring-1 ring-[#D5E6F5]">
            <p className="text-base font-medium text-[#1B3B5F]">
              Aún no tienes rutas asignadas.
            </p>
            <p className="mt-1 text-sm text-[#4C6B8A]">
              Cuando tu organización te asigne una recolección, aparecerá aquí con su ubicación.
            </p>
          </div>
        ) : (
          <ul className="grid gap-5 md:grid-cols-2">
            {sortedRoutes.map(({ id, offer, spot, notes, status }) => (
              <li key={id} className="flex">
                <article className="flex w-full flex-col justify-between overflow-hidden rounded-3xl bg-white shadow-[0_10px_30px_rgba(27,59,95,0.07)] ring-1 ring-[#D5E6F5]">
                  <div className="space-y-4 p-5 pb-3">
                    <div className="flex items-start gap-3">
                      <PetBottleIllustration presentation={offer.material.presentation} />
                      <div className="min-w-0 flex-1 space-y-2">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <h3 className="text-base font-bold text-[#1B3B5F]">
                            {offer.material.category} · {offer.material.presentation}
                          </h3>
                          <span
                            className={cn(
                              "inline-flex shrink-0 items-center rounded-full px-3 py-1 text-xs font-semibold",
                              status === "asignada"
                                ? "bg-[#E3F1FC] text-[#257BC0]"
                                : "bg-[#EAF6DC] text-[#2A5B10]",
                            )}
                          >
                            {ROUTE_STATUS_LABELS[status]}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="text-[#4C6B8A]">Estado solicitado:</span>
                          <span className="rounded-full bg-[#E5F2FB] px-2.5 py-0.5 font-semibold text-[#257BC0]">
                            {MATERIAL_CONDITION_LABELS[offer.material_condition]}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="text-[#4C6B8A]">Precio de la oferta:</span>
                          <span className="rounded-full bg-[#EAF6DC] px-2.5 py-0.5 font-semibold text-[#2A5B10]">
                            {formatCOP(offer.price_per_kg)}/kg
                          </span>
                        </div>

                        <div className="rounded-2xl bg-[#F4FAFF] p-3 text-sm ring-1 ring-[#D5E6F5]">
                          <p className="text-xs font-semibold text-[#4C6B8A]">Foco de recolección</p>
                          {spot ? (
                            <div className="mt-1 space-y-1">
                              <p className="break-words font-semibold text-[#1B3B5F]">
                                {spot.title}
                              </p>
                              <a
                                href={`https://www.google.com/maps?q=${spot.lat},${spot.lng}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-xs font-semibold text-[#257BC0] underline underline-offset-4"
                              >
                                Ver en Google Maps ({spot.lat.toFixed(4)}, {spot.lng.toFixed(4)}) ↗
                              </a>
                            </div>
                          ) : (
                            <p className="mt-1 text-sm text-[#4C6B8A]">Sin foco asignado</p>
                          )}
                        </div>

                        {notes ? (
                          <div className="text-sm">
                            <span className="font-semibold text-[#1B3B5F]">Notas: </span>
                            <span className="whitespace-pre-wrap break-words text-[#4C6B8A]">
                              {notes}
                            </span>
                          </div>
                        ) : null}
                      </div>
                    </div>

                    {status === "asignada" && offer.status === "en_proceso" && !offer.shipment ? (
                      <div className="pt-1">
                        <Link
                          href={{ pathname: "/reciclador/entrega", query: { route: id } }}
                          className={cn(
                            buttonVariants(),
                            "rounded-full bg-gradient-to-r from-[#86C23B] to-[#6DA924] px-5 font-semibold text-white shadow-[0_6px_16px_rgba(109,169,36,0.28)] hover:brightness-105",
                          )}
                        >
                          Registrar entrega →
                        </Link>
                      </div>
                    ) : null}
                  </div>
                  <CardWaveBottom variant={status === "completada" ? "green" : "ocean"} />
                </article>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="collections-heading" className="space-y-4">
        <h2 id="collections-heading" className="text-lg font-bold text-[#1B3B5F]">
          Mis entregas
        </h2>
        {collections.length === 0 ? (
          <div className="rounded-3xl bg-white p-8 text-center shadow-[0_10px_30px_rgba(27,59,95,0.06)] ring-1 ring-[#D5E6F5]">
            <p className="text-sm text-[#4C6B8A]">Aún no tienes entregas registradas.</p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-3xl bg-white shadow-[0_10px_30px_rgba(27,59,95,0.07)] ring-1 ring-[#D5E6F5]">
            <div className="p-4 sm:p-5">
              <Table aria-labelledby="collections-heading">
                <TableHeader>
                  <TableRow>
                    <TableHead>Peso</TableHead>
                    <TableHead>Revisión</TableHead>
                    <TableHead className="text-right">Valor generado</TableHead>
                    <TableHead>Fecha</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {collections.map(({ id, weight_kg, declared_weight_kg, review, created_at, offer }) => (
                    <TableRow key={id}>
                      <TableCell className="font-semibold text-[#1B3B5F]">
                        {review !== "pendiente" &&
                        Number(weight_kg) !== Number(declared_weight_kg)
                          ? `Declarado ${formatKg(declared_weight_kg)} · Recibido ${formatKg(weight_kg)}`
                          : formatKg(weight_kg)}
                      </TableCell>
                      <TableCell>
                        <span
                          className={cn(
                            "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
                            REVIEW_BADGE[review],
                          )}
                        >
                          {REVIEW_STATUS_LABELS[review]}
                        </span>
                      </TableCell>
                      <TableCell className="text-right tabular-nums text-[#1B3B5F]">
                        {/* kg confirmados por el precio de la oferta; no es un pago */}
                        {review === "aprobada"
                          ? formatCOP(Number(weight_kg) * Number(offer.price_per_kg))
                          : "—"}
                      </TableCell>
                      <TableCell className="text-[#4C6B8A]">{formatDate(created_at)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            <CardWaveBottom variant="ocean" />
          </div>
        )}
      </section>
    </main>
  );
}
