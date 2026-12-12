// Asignación y seguimiento de rutas de los recicladores de la organización.

import { CardWaveBottom } from "@/components/brand/BottleIcons";
import { CompanyPageHeader } from "@/components/layout/CompanyPageHeader";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { listOrgOffers } from "@/features/offers/queries";
import { AssignRouteForm } from "@/features/routes/components/organizacion/assign-route-form";
import { listOrgCollectors, listOrgRoutes } from "@/features/routes/queries";
import { listSpots } from "@/features/spots/queries";
import { formatKg, ROUTE_STATUS_LABELS } from "@/lib/format";
import { cn } from "@/lib/utils";

export default async function Page() {
  const [offers, collectors, spots, routes] = await Promise.all([
    listOrgOffers(),
    listOrgCollectors(),
    listSpots(),
    listOrgRoutes(),
  ]);
  const assignableOffers = offers.filter((offer) => offer.status === "en_proceso" && !offer.shipment);
  const reportedSpots = spots.filter((spot) => spot.status === "reportado");

  return (
    <main className="space-y-8">
      <CompanyPageHeader
        title="Rutas"
        subtitle="Asigna ofertas en proceso y focos reportados a los recicladores de tu organización."
      />

      <section aria-labelledby="asignar-ruta">
        <div className="overflow-hidden rounded-3xl bg-white shadow-[0_10px_30px_rgba(27,59,95,0.07)] ring-1 ring-[#D5E6F5]">
          <div className="space-y-4 p-6 pb-4">
            <h2 id="asignar-ruta" className="text-lg font-bold text-[#1B3B5F]">
              Asignar ruta
            </h2>
            <AssignRouteForm
              offers={assignableOffers.map((offer) => ({
                id: offer.id,
                label: `${offer.material.category} · ${offer.material.presentation} · ${formatKg(offer.quantity_kg)} · ${offer.company.company_name ?? offer.company.full_name}`,
              }))}
              collectors={collectors}
              spots={reportedSpots.map(({ id, title }) => ({ id, title }))}
            />
          </div>
          <CardWaveBottom variant="green" />
        </div>
      </section>

      <section aria-labelledby="rutas-asignadas" className="space-y-3">
        <h2 id="rutas-asignadas" className="text-lg font-bold text-[#1B3B5F]">
          Rutas asignadas
        </h2>
        {routes.length === 0 ? (
          <div className="rounded-3xl bg-white p-8 text-center shadow-[0_10px_30px_rgba(27,59,95,0.06)] ring-1 ring-[#D5E6F5]">
            <p className="text-sm text-[#4C6B8A]">Aún no hay rutas asignadas.</p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-3xl bg-white shadow-[0_10px_30px_rgba(27,59,95,0.07)] ring-1 ring-[#D5E6F5]">
            <div className="p-4 sm:p-5">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Reciclador</TableHead>
                    <TableHead>Oferta</TableHead>
                    <TableHead>Foco</TableHead>
                    <TableHead>Estado</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {routes.map((route) => (
                    <TableRow key={route.id}>
                      <TableCell className="font-semibold text-[#1B3B5F]">
                        {route.collector.full_name}
                      </TableCell>
                      <TableCell>
                        {route.offer.material.category} · {route.offer.material.presentation} ·{" "}
                        {formatKg(route.offer.quantity_kg)}
                      </TableCell>
                      <TableCell className="text-[#4C6B8A]">
                        {route.spot?.title ?? "Sin foco"}
                      </TableCell>
                      <TableCell>
                        <span
                          className={cn(
                            "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
                            route.status === "completada"
                              ? "bg-[#EAF6DC] text-[#2A5B10]"
                              : "bg-[#E3F1FC] text-[#257BC0]",
                          )}
                        >
                          {ROUTE_STATUS_LABELS[route.status]}
                        </span>
                      </TableCell>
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
