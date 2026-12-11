// Rutas y entregas del reciclador. RPC: ninguna.

import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
  formatDate,
  formatKg,
  MATERIAL_CONDITION_LABELS,
  REVIEW_STATUS_LABELS,
  ROUTE_STATUS_LABELS,
} from "@/lib/format";

export default async function Page() {
  const [routes, collections] = await Promise.all([listMyRoutes(), listMyCollections()]);
  const sortedRoutes = routes.toSorted(
    (a, b) => Number(b.status === "asignada") - Number(a.status === "asignada"),
  );

  return (
    <main className="space-y-8">
      <section aria-labelledby="routes-heading" className="space-y-4">
        <h1 id="routes-heading" className="text-2xl font-semibold">Mis rutas</h1>

        {sortedRoutes.length === 0 ? (
          <p className="text-sm text-muted-foreground">Aún no tienes rutas.</p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2">
            {sortedRoutes.map(({ id, offer, spot, notes, status }) => (
              <li key={id}>
                <Card className="h-full">
                  <CardHeader>
                    <Badge variant={status === "asignada" ? "default" : "secondary"}>
                      {ROUTE_STATUS_LABELS[status]}
                    </Badge>
                    <CardTitle>{offer.material.category} · {offer.material.presentation}</CardTitle>
                  </CardHeader>
                  <CardContent className="flex flex-1 flex-col gap-3">
                    <dl className="space-y-3">
                      <div>
                        <dt className="font-medium">Estado solicitado del material</dt>
                        <dd><Badge variant="outline">{MATERIAL_CONDITION_LABELS[offer.material_condition]}</Badge></dd>
                      </div>
                      <div>
                        <dt className="font-medium">Foco</dt>
                        <dd>
                          {spot ? (
                            <>
                              <p className="wrap-break-word">{spot.title}</p>
                              <a
                                href={`https://www.google.com/maps?q=${spot.lat},${spot.lng}`}
                                className="text-primary underline underline-offset-4"
                              >
                                Ver en Google Maps ({spot.lat}, {spot.lng})
                              </a>
                            </>
                          ) : "Sin foco asignado"}
                        </dd>
                      </div>
                      {notes && (
                        <div>
                          <dt className="font-medium">Notas</dt>
                          <dd className="whitespace-pre-wrap wrap-break-word">{notes}</dd>
                        </div>
                      )}
                    </dl>
                    {status === "asignada" && offer.status === "en_proceso" && !offer.shipment && (
                      <Link
                        href={{ pathname: "/reciclador/entrega", query: { route: id } }}
                        className={buttonVariants({ className: "mt-auto self-start" })}
                      >
                        Registrar entrega
                      </Link>
                    )}
                  </CardContent>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="collections-heading" className="space-y-4">
        <h2 id="collections-heading" className="text-xl font-semibold">Mis entregas</h2>
        {collections.length === 0 ? (
          <p className="text-sm text-muted-foreground">Aún no tienes entregas.</p>
        ) : (
          <Card>
            <CardContent>
              <Table aria-labelledby="collections-heading">
                <TableHeader>
                  <TableRow>
                    <TableHead>Peso</TableHead>
                    <TableHead>Revisión</TableHead>
                    <TableHead>Fecha</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {collections.map(({ id, weight_kg, review, created_at }) => (
                    <TableRow key={id}>
                      <TableCell>{formatKg(weight_kg)}</TableCell>
                      <TableCell><Badge variant="outline">{REVIEW_STATUS_LABELS[review]}</Badge></TableCell>
                      <TableCell>{formatDate(created_at)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}
      </section>
    </main>
  );
}
