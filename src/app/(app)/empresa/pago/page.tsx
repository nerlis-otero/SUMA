// Maqueta no funcional de la pantalla de pago. RPC: ninguna.


import { CardWaveBottom } from "@/components/brand/BottleIcons";
import { CompanyPageHeader } from "@/components/layout/CompanyPageHeader";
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
    <main className="space-y-6">
      <CompanyPageHeader
        title="Pago"
        subtitle="Resumen de ofertas completadas listas para liquidación."
      />

      <Alert className="rounded-2xl border-input bg-white">
        <AlertDescription className="text-[#385778]">
          Maqueta: los pagos en línea no están habilitados en el MVP.
        </AlertDescription>
      </Alert>

      <div className="overflow-hidden rounded-3xl bg-white shadow-[0_10px_30px_rgba(27,59,95,0.07)] ring-1 ring-border">
        <div className="space-y-4 p-6">
          {offers.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Aún no hay ofertas completadas.
            </p>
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
                    <TableCell className="font-medium text-foreground">
                      {o.material.category} · {o.material.presentation}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">{formatKg(o.quantity_kg)}</TableCell>
                    <TableCell className="text-right font-semibold whitespace-nowrap text-foreground">
                      {formatCOP(o.total_value)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E6F0FA] pt-4">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Total acumulado</p>
              <p className="text-xl font-extrabold text-foreground">
                {formatCOP(total)}
              </p>
            </div>
            <Button disabled variant="brand" className="rounded-full px-6">
              Pagar · próximamente
            </Button>
          </div>
        </div>
        <CardWaveBottom variant="green" />
      </div>
    </main>
  );
}
