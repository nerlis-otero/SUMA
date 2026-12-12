// Tablero de impacto agregado (vistas impact_stats y leaderboard). Requiere sesion. RPC: ninguna.
import Link from "next/link";
import { CardWaveBottom } from "@/components/brand/BottleIcons";
import { SumaLogo } from "@/components/brand/SumaLogo";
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
    // cop_paid suma el valor pedido de las ofertas completadas; el MVP no registra pagos.
    { label: "Valor de ofertas completadas", value: formatCOP(stats.cop_paid ?? 0) },
  ];
  const top = leaderboard.slice(0, 10);

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-[#EDF6FD] via-[#F5FAFE] to-[#EDF6FD]">
      <div
        aria-hidden="true"
        className="h-1.5 w-full bg-gradient-to-r from-[#257BC0] via-[#3B9AD9] to-[#82BE37]"
      />
      <header className="border-b border-border/80 bg-white/95 shadow-[0_4px_20px_rgba(27,59,95,0.05)] backdrop-blur">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-3">
          <Link href="/">
            <SumaLogo markClassName="size-8" showSubtitle />
          </Link>
          <Link href="/" className={buttonVariants({ variant: "outline", className: "rounded-full px-4" })}>
            Volver
          </Link>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 p-4 py-6">
        <div className="space-y-1">
          <span className="inline-block rounded-full bg-[#EAF6DC] px-3 py-0.5 text-xs font-semibold text-[#2A5B10]">
            Impacto en Cartagena
          </span>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#1B3B5F]">
            Tablero de impacto
          </h1>
        </div>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          {cards.map((c, idx) => (
            <Card key={c.label} className="relative overflow-hidden">
              <div
                aria-hidden="true"
                className={
                  idx % 2 === 0
                    ? "absolute inset-x-0 top-0 h-1 bg-[#257BC0]"
                    : "absolute inset-x-0 top-0 h-1 bg-[#82BE37]"
                }
              />
              <CardHeader>
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {c.label}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-extrabold text-[#1B3B5F]">{c.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-bold text-[#1B3B5F]">Top 10 recicladores</h2>
          {top.length === 0 ? (
            <p className="text-sm text-muted-foreground">Aun no hay puntos.</p>
          ) : (
            <Card className="overflow-hidden pb-0">
              <CardContent>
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
                        <TableCell className="font-semibold text-[#257BC0]">{i + 1}</TableCell>
                        <TableCell className="font-medium">{r.full_name ?? "Sin nombre"}</TableCell>
                        <TableCell className="text-right">
                          {formatKg(r.kg ?? 0)}
                        </TableCell>
                        <TableCell className="text-right font-semibold text-[#2A5B10]">
                          {r.points ?? 0}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
              <CardWaveBottom variant="green" />
            </Card>
          )}
        </section>
      </main>
    </div>
  );
}
