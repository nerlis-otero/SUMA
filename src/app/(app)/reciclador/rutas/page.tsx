// Rutas y entregas del reciclador. RPC: ninguna.

import Link from "next/link";


import { CardWaveBottom, PetBottleIllustration } from "@/components/brand/BottleIcons";
import { EmptyState } from "@/components/feedback/EmptyState";
import { CountUp } from "@/components/motion/CountUp";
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
import { Alert, AlertDescription } from "@/components/ui/alert";
import { requireProfile } from "@/features/auth/queries";
import { listMyCollections } from "@/features/collections/queries";
import { listMyRoutes } from "@/features/routes/queries";
import { JoinOrganizationCard } from "@/features/spots/components/join-organization-card";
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

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ unido?: string | string[] }>;
}) {
  const [{ unido }, profile, routes, collections] = await Promise.all([
    searchParams,
    requireProfile(),
    listMyRoutes(),
    listMyCollections(),
  ]);
  const isIndividual = profile.subrole === "individual";
  const justJoined = unido === "1" && profile.subrole === "miembro";
  const sortedRoutes = routes.toSorted(
    (a, b) => Number(b.status === "asignada") - Number(a.status === "asignada"),
  );
  const openRoutes = routes.filter(
    (r) => r.status === "asignada" && r.offer.status === "en_proceso" && !r.offer.shipment,
  );
  const approvedCollections = collections.filter((c) => c.review === "aprobada");
  const approvedKg = approvedCollections.reduce((sum, c) => sum + Number(c.weight_kg), 0);
  const estimatedCOP = approvedCollections.reduce(
    (sum, c) => sum + Number(c.weight_kg) * Number(c.offer.price_per_kg),
    0,
  );

  return (
    <main className="space-y-6">
      <CompanyPageHeader
        title="Mis rutas"
        subtitle="Tu trabajo, tu ganancia: cada kilo aprobado suma al valor que genera tu recolección."
      />

      {justJoined ? (
        <Alert className="rounded-2xl border-[#CBE6B0] bg-[#F2FAEC]">
          <AlertDescription className="text-[#1B3B5F]">
            Ya eres parte de la organización. Cuando te asigne una ruta, aparecerá aquí.
          </AlertDescription>
        </Alert>
      ) : null}

      {isIndividual ? <JoinOrganizationCard /> : null}

      <section
        aria-label="Resumen de tu actividad"
        className="rounded-3xl bg-foreground p-5 text-white shadow-[0_12px_32px_rgba(27,59,95,0.22)] sm:p-6"
      >
        <div className="flex flex-wrap items-center gap-5">
          <dl className="grid min-w-0 flex-1 grid-cols-3 gap-3 sm:gap-4">
            <div className="min-w-0">
              <dt className="text-[11px] leading-tight font-medium text-white/70 sm:text-xs">Rutas por recoger</dt>
              <dd className="text-base font-extrabold break-words sm:text-2xl lg:text-3xl"><CountUp value={openRoutes.length} /></dd>
            </div>
            <div className="min-w-0">
              <dt className="text-[11px] leading-tight font-medium text-white/70 sm:text-xs">Kg aprobados</dt>
              <dd className="text-base font-extrabold break-words sm:text-2xl lg:text-3xl"><CountUp value={approvedKg} format="kg" /></dd>
            </div>
            <div className="min-w-0">
              <dt className="text-[11px] leading-tight font-medium text-white/70 sm:text-xs">Valor generado*</dt>
              <dd className="text-base font-extrabold break-words sm:text-2xl lg:text-3xl"><CountUp value={estimatedCOP} format="cop" /></dd>
            </div>
          </dl>
          {openRoutes[0] ? (
            <Link
              href={{ pathname: "/reciclador/entrega", query: { route: openRoutes[0].id } }}
              className={cn(buttonVariants({ variant: "cta", size: "lg" }), "w-full justify-center rounded-full sm:w-auto")}
            >
              Registrar entrega →
            </Link>
          ) : (
            <Link
              href="/reciclador/progreso"
              className={cn(buttonVariants({ variant: "secondary", size: "lg" }), "w-full justify-center rounded-full sm:w-auto")}
            >
              Ver mi progreso →
            </Link>
          )}
        </div>
        <p className="mt-3 text-xs text-white/65">
          *Estimado según el precio por kg de las ofertas y los kg ya aprobados por tu organización.
        </p>
      </section>

      <section aria-labelledby="routes-heading" className="space-y-4">
        <h2 id="routes-heading" className="sr-only">
          Rutas asignadas
        </h2>
        {sortedRoutes.length === 0 ? (
          <EmptyState
            title="Aún no tienes rutas asignadas"
            description={
              isIndividual
                ? "Las rutas las asigna una organización recicladora. Únete a una con su código de invitación (arriba) y, mientras tanto, reporta los focos de plástico que encuentres."
                : "Cuando tu organización te asigne una recolección en playas o canales, aparecerá aquí con su ubicación y el material que debes recoger."
            }
          >
            <Link
              href="/reciclador/reportar"
              className={cn(buttonVariants({ variant: "outline" }), "rounded-full")}
            >
              Reportar un foco de plástico →
            </Link>
          </EmptyState>
        ) : (
          <ul className="suma-stagger grid gap-5 md:grid-cols-2">
            {sortedRoutes.map(({ id, offer, spot, notes, status }) => (
              <li key={id} className="flex">
                <article className="flex w-full flex-col justify-between overflow-hidden rounded-3xl bg-white shadow-[0_10px_30px_rgba(27,59,95,0.07)] ring-1 ring-[#D5E6F5]">
                  <div className="space-y-4 p-5 pb-3">
                    {/* En movil la botella acompaña solo al titulo y los detalles usan
                        todo el ancho de la tarjeta (grid + contents); desde sm, columna. */}
                    <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-2.5 sm:flex sm:items-start sm:gap-3">
                      <PetBottleIllustration presentation={offer.material.presentation} />
                      <div className="contents sm:block sm:min-w-0 sm:flex-1 sm:space-y-2">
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

                        <div className="col-span-2 flex flex-wrap items-center gap-2 text-xs">
                          <span className="text-[#4C6B8A]">Estado solicitado:</span>
                          <span className="rounded-full bg-[#E5F2FB] px-2.5 py-0.5 font-semibold text-[#257BC0]">
                            {MATERIAL_CONDITION_LABELS[offer.material_condition]}
                          </span>
                        </div>

                        <div className="col-span-2 flex flex-wrap items-center gap-2 text-xs">
                          <span className="text-[#4C6B8A]">Precio de la oferta:</span>
                          <span className="rounded-full bg-[#EAF6DC] px-2.5 py-0.5 font-semibold text-[#2A5B10]">
                            {formatCOP(offer.price_per_kg)}/kg
                          </span>
                        </div>

                        <div className="col-span-2 rounded-2xl bg-[#F4FAFF] p-3 text-sm ring-1 ring-[#D5E6F5]">
                          <p className="text-xs font-semibold text-[#4C6B8A]">Foco de recolección</p>
                          {spot ? (
                            <div className="mt-1 space-y-2">
                              <p className="break-words font-semibold text-[#1B3B5F]">
                                {spot.title}
                              </p>
                              <a
                                href={`https://www.google.com/maps?q=${spot.lat},${spot.lng}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-4 text-sm font-semibold text-primary ring-1 ring-[#C8DEF1] transition-colors touch-manipulation hover:bg-[#E5F2FB] active:scale-[0.98] motion-reduce:active:scale-100"
                              >
                                <svg viewBox="0 0 20 20" fill="none" className="size-4 shrink-0" aria-hidden="true">
                                  <path d="M10 17.5C10 17.5 15.5 12.6 15.5 8.2C15.5 5.1 13 2.5 10 2.5C7 2.5 4.5 5.1 4.5 8.2C4.5 12.6 10 17.5 10 17.5Z" stroke="currentColor" strokeWidth="1.6" />
                                  <circle cx="10" cy="8.2" r="2" fill="currentColor" />
                                </svg>
                                Cómo llegar
                                <span className="sr-only">(abre Google Maps)</span>
                              </a>
                              <p className="text-[11px] text-muted-foreground tabular-nums">
                                {spot.lat.toFixed(4)}, {spot.lng.toFixed(4)}
                              </p>
                            </div>
                          ) : (
                            <p className="mt-1 text-sm text-[#4C6B8A]">Sin foco asignado</p>
                          )}
                        </div>

                        {notes ? (
                          <div className="col-span-2 text-sm">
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
                          className={cn(buttonVariants({ variant: "cta" }), "w-full rounded-full sm:w-auto")}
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
          <EmptyState
            title="Aún no tienes entregas registradas"
            description="Cuando registres tu primera entrega con foto, aquí verás su estado: pendiente, aprobada o rechazada."
          />
        ) : (
          <div className="overflow-hidden rounded-3xl bg-white shadow-[0_10px_30px_rgba(27,59,95,0.07)] ring-1 ring-[#D5E6F5]">
            {/* Movil: lista apilada (sin scroll lateral); desde sm: tabla. */}
            <ul className="suma-stagger divide-y divide-[#E6F0FA] px-4 pt-2 pb-1 sm:hidden" aria-labelledby="collections-heading">
              {collections.map(({ id, weight_kg, declared_weight_kg, review, created_at, offer }) => (
                <li key={id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-[#1B3B5F]">
                      {review !== "pendiente" && Number(weight_kg) !== Number(declared_weight_kg)
                        ? `${formatKg(weight_kg)} recibidos`
                        : formatKg(weight_kg)}
                    </p>
                    <p className="text-xs text-[#4C6B8A]">
                      {formatDate(created_at)}
                      {review !== "pendiente" && Number(weight_kg) !== Number(declared_weight_kg)
                        ? ` · declaraste ${formatKg(declared_weight_kg)}`
                        : ""}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <span
                      className={cn(
                        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
                        REVIEW_BADGE[review],
                      )}
                    >
                      {REVIEW_STATUS_LABELS[review]}
                    </span>
                    {review === "aprobada" ? (
                      <span className="text-sm font-semibold tabular-nums text-[#1B3B5F]">
                        {formatCOP(Number(weight_kg) * Number(offer.price_per_kg))}
                      </span>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
            <div className="hidden p-4 sm:block sm:p-5">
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
                      <TableCell className="font-semibold whitespace-nowrap text-[#1B3B5F]">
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
                      <TableCell className="text-right whitespace-nowrap tabular-nums text-[#1B3B5F]">
                        {/* kg confirmados por el precio de la oferta; no es un pago */}
                        {review === "aprobada"
                          ? formatCOP(Number(weight_kg) * Number(offer.price_per_kg))
                          : "—"}
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-[#4C6B8A]">{formatDate(created_at)}</TableCell>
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
