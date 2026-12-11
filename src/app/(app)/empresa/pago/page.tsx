// Maqueta no funcional de la pantalla de pago. RPC: ninguna.

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { listCompanyOffers } from "@/features/offers/queries";
import { formatCOP, formatKg } from "@/lib/format";

export default async function Page() {
  const offers = (await listCompanyOffers()).filter(
    (o) => o.status === "completada",
  );
  const total = offers.reduce((sum, o) => sum + o.total_value, 0);

  return (
    <main className="space-y-4">
      <h1 className="text-2xl font-semibold">Pago</h1>
      <Alert>
        <AlertDescription>
          Maqueta: los pagos no estan disponibles en el MVP
        </AlertDescription>
      </Alert>
      {offers.length === 0 ? (
        <p className="text-muted-foreground">Aun no hay ofertas completadas</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Material</TableHead>
              <TableHead>Cantidad</TableHead>
              <TableHead className="text-right">Valor total</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {offers.map((o) => (
              <TableRow key={o.id}>
                <TableCell>
                  {o.material.category} - {o.material.presentation}
                </TableCell>
                <TableCell>{formatKg(o.quantity_kg)}</TableCell>
                <TableCell className="text-right">{formatCOP(o.total_value)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
      <div className="flex items-center justify-between gap-2 border-t pt-4">
        <p className="text-lg font-semibold">Total a pagar: {formatCOP(total)}</p>
        <Button disabled>Pagar</Button>
      </div>
    </main>
  );
}
