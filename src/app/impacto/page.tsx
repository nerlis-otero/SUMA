// Tablero de impacto agregado (vistas impact_stats y leaderboard). Requiere sesion. RPC: ninguna.
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getImpactStats, getLeaderboard } from "@/features/rewards/queries";
import { formatCOP, formatKg } from "@/lib/format";

export default async function Page() {
  const [stats, leaderboard] = await Promise.all([
    getImpactStats(),
    getLeaderboard(),
  ]);

  const cards = [
    { label: "Kg recuperados", value: formatKg(stats.kg_recovered ?? 0) },
    { label: "Ofertas completadas", value: String(stats.offers_completed ?? 0) },
    { label: "Focos limpiados", value: String(stats.spots_cleaned ?? 0) },
    { label: "Recicladores", value: String(stats.collectors ?? 0) },
    { label: "COP pagados", value: formatCOP(stats.cop_paid ?? 0) },
  ];
  const top = leaderboard.slice(0, 10);

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-6 p-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Impacto</h1>
        <Link href="/" className="text-sm underline">
          Volver
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {cards.map((c) => (
          <Card key={c.label}>
            <CardHeader>
              <CardTitle className="text-sm font-normal text-muted-foreground">
                {c.label}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{c.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <section className="flex flex-col gap-2">
        <h2 className="text-lg font-semibold">Top 10 recicladores</h2>
        {top.length === 0 ? (
          <p className="text-sm text-muted-foreground">Aun no hay puntos.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>#</TableHead>
                <TableHead>Reciclador</TableHead>
                <TableHead className="text-right">Kg</TableHead>
                <TableHead className="text-right">Puntos</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {top.map((r, i) => (
                <TableRow key={r.profile_id ?? i}>
                  <TableCell>{i + 1}</TableCell>
                  <TableCell>{r.full_name ?? "Sin nombre"}</TableCell>
                  <TableCell className="text-right">
                    {formatKg(r.kg ?? 0)}
                  </TableCell>
                  <TableCell className="text-right">{r.points ?? 0}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </section>
    </main>
  );
}
