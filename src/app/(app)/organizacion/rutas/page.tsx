// Asignación y seguimiento de rutas de los recicladores de la organización.

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { listOrgOffers } from "@/features/offers/queries";
import { AssignRouteForm } from "@/features/routes/components/organizacion/assign-route-form";
import { listOrgCollectors, listOrgRoutes } from "@/features/routes/queries";
import { listSpots } from "@/features/spots/queries";
import { formatKg, ROUTE_STATUS_LABELS } from "@/lib/format";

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
    <main className="space-y-6">
      <h1 className="text-2xl font-semibold">Rutas</h1>
      <Card>
        <CardHeader>
          <CardTitle>Asignar ruta</CardTitle>
        </CardHeader>
        <CardContent>
          <AssignRouteForm
            offers={assignableOffers.map((offer) => ({
              id: offer.id,
              label: `${offer.material.category} · ${offer.material.presentation} · ${formatKg(offer.quantity_kg)} · ${offer.company.company_name ?? offer.company.full_name}`,
            }))}
            collectors={collectors}
            spots={reportedSpots.map(({ id, title }) => ({ id, title }))}
          />
        </CardContent>
      </Card>
      <section aria-labelledby="rutas-asignadas" className="space-y-3">
        <h2 id="rutas-asignadas" className="text-lg font-semibold">Rutas asignadas</h2>
        {routes.length === 0 ? (
          <p className="text-sm text-muted-foreground">Aún no hay rutas asignadas.</p>
        ) : (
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
                  <TableCell>{route.collector.full_name}</TableCell>
                  <TableCell>
                    {route.offer.material.category} · {route.offer.material.presentation} ·{" "}
                    {formatKg(route.offer.quantity_kg)}
                  </TableCell>
                  <TableCell>{route.spot?.title ?? "Sin foco"}</TableCell>
                  <TableCell><Badge variant="outline">{ROUTE_STATUS_LABELS[route.status]}</Badge></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </section>
    </main>
  );
}
