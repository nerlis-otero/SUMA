// Puntos acumulados (rewards_ledger) y tabla de posiciones (leaderboard). RPC: ninguna.

import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { requireProfile } from "@/features/auth/queries";
import { getLeaderboard, getMyPoints } from "@/features/rewards/queries";
import { formatDate, formatKg } from "@/lib/format";

const pointsFormatter = new Intl.NumberFormat("es-CO");
const movementFormatter = new Intl.NumberFormat("es-CO", { signDisplay: "exceptZero" });

export default async function Page() {
  const [profile, { total, movements }, leaderboard] = await Promise.all([
    requireProfile(),
    getMyPoints(),
    getLeaderboard(),
  ]);

  return (
    <main className="space-y-8">
      <section aria-labelledby="points-heading" className="space-y-4">
        <h1 id="points-heading" className="text-2xl font-semibold">Mis puntos</h1>
        <Card>
          <CardContent>
            <p className="text-2xl font-semibold">{pointsFormatter.format(total)} puntos acumulados</p>
          </CardContent>
        </Card>
      </section>

      <section aria-labelledby="movements-heading" className="space-y-4">
        <h2 id="movements-heading" className="text-xl font-semibold">Movimientos</h2>
        {movements.length === 0 ? (
          <p className="text-sm text-muted-foreground">Aún no tienes movimientos.</p>
        ) : (
          <Card>
            <CardContent>
              <Table aria-labelledby="movements-heading">
                <TableHeader>
                  <TableRow>
                    <TableHead>Motivo</TableHead>
                    <TableHead className="text-right">Puntos</TableHead>
                    <TableHead>Fecha</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {movements.map(({ id, reason, points, created_at }) => (
                    <TableRow key={id}>
                      <TableCell className="whitespace-normal">{reason}</TableCell>
                      <TableCell className="text-right tabular-nums">{movementFormatter.format(points)}</TableCell>
                      <TableCell>{formatDate(created_at)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}
      </section>

      <section aria-labelledby="leaderboard-heading" className="space-y-4">
        <h2 id="leaderboard-heading" className="text-xl font-semibold">Tabla de posiciones</h2>
        {leaderboard.length === 0 ? (
          <p className="text-sm text-muted-foreground">Aún no hay posiciones.</p>
        ) : (
          <Card>
            <CardContent>
              <Table aria-labelledby="leaderboard-heading">
                <TableHeader>
                  <TableRow>
                    <TableHead>Nombre</TableHead>
                    <TableHead className="text-right">Puntos</TableHead>
                    <TableHead className="text-right">Peso aprobado</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {leaderboard.map((entry, index) => {
                    const isCurrentProfile = entry.profile_id === profile.id;

                    return (
                      <TableRow
                        key={entry.profile_id ?? index}
                        data-state={isCurrentProfile ? "selected" : undefined}
                        className={isCurrentProfile ? "font-semibold" : undefined}
                      >
                        <TableCell className="whitespace-normal">
                          {entry.full_name ?? "Sin nombre"}{isCurrentProfile && " (tú)"}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">{pointsFormatter.format(entry.points ?? 0)}</TableCell>
                        <TableCell className="text-right tabular-nums">{formatKg(entry.kg ?? 0)}</TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}
      </section>
    </main>
  );
}
