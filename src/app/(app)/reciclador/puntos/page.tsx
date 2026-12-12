// Puntos acumulados (rewards_ledger) y tabla de posiciones (leaderboard). RPC: ninguna.

import { CardWaveBottom } from "@/components/brand/BottleIcons";
import { StepEarnIcon } from "@/components/brand/SumaIcons";
import { CompanyPageHeader } from "@/components/layout/CompanyPageHeader";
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
import { cn } from "@/lib/utils";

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
      <CompanyPageHeader
        title="Mis puntos"
        subtitle="Acumula puntos por cada kilo aprobado y sube posiciones en el ranking de Cartagena."
      />

      <section aria-labelledby="points-heading">
        <h2 id="points-heading" className="sr-only">
          Resumen de puntos
        </h2>
        <div className="overflow-hidden rounded-3xl bg-white shadow-[0_10px_30px_rgba(27,59,95,0.07)] ring-1 ring-[#D5E6F5]">
          <div className="flex flex-wrap items-center justify-between gap-4 p-6 pb-4">
            <div className="flex items-center gap-4">
              <StepEarnIcon className="size-16 shrink-0" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#4C6B8A]">
                  Total acumulado
                </p>
                <p className="text-3xl font-extrabold text-[#1B3B5F]">
                  {pointsFormatter.format(total)}{" "}
                  <span className="text-lg font-bold text-[#6DA924]">puntos</span>
                </p>
              </div>
            </div>
            <span className="rounded-full bg-[#EAF6DC] px-4 py-1.5 text-xs font-semibold text-[#2A5B10]">
              Más puntos por plásticos de menor valor comercial
            </span>
          </div>
          <CardWaveBottom variant="green" />
        </div>
      </section>

      <section aria-labelledby="movements-heading" className="space-y-4">
        <h2 id="movements-heading" className="text-lg font-bold text-[#1B3B5F]">
          Movimientos
        </h2>
        {movements.length === 0 ? (
          <div className="rounded-3xl bg-white p-8 text-center shadow-[0_10px_30px_rgba(27,59,95,0.06)] ring-1 ring-[#D5E6F5]">
            <p className="text-sm text-[#4C6B8A]">Aún no tienes movimientos.</p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-3xl bg-white shadow-[0_10px_30px_rgba(27,59,95,0.07)] ring-1 ring-[#D5E6F5]">
            <div className="p-4 sm:p-5">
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
                      <TableCell className="whitespace-normal font-medium text-[#1B3B5F]">
                        {reason}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        <span className="inline-block rounded-full bg-[#EAF6DC] px-2.5 py-0.5 text-xs font-bold text-[#2A5B10]">
                          {movementFormatter.format(points)}
                        </span>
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

      <section aria-labelledby="leaderboard-heading" className="space-y-4">
        <h2 id="leaderboard-heading" className="text-lg font-bold text-[#1B3B5F]">
          Tabla de posiciones
        </h2>
        {leaderboard.length === 0 ? (
          <div className="rounded-3xl bg-white p-8 text-center shadow-[0_10px_30px_rgba(27,59,95,0.06)] ring-1 ring-[#D5E6F5]">
            <p className="text-sm text-[#4C6B8A]">Aún no hay posiciones.</p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-3xl bg-white shadow-[0_10px_30px_rgba(27,59,95,0.07)] ring-1 ring-[#D5E6F5]">
            <div className="p-4 sm:p-5">
              <Table aria-labelledby="leaderboard-heading">
                <TableHeader>
                  <TableRow>
                    <TableHead>#</TableHead>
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
                        className={cn(isCurrentProfile && "bg-[#EEF7FE] font-semibold")}
                      >
                        <TableCell>
                          <span
                            className={cn(
                              "inline-grid size-6 place-items-center rounded-full text-xs font-bold",
                              index === 0
                                ? "bg-[#FEF0C7] text-[#9A6700]"
                                : index === 1
                                  ? "bg-[#E5F2FB] text-[#257BC0]"
                                  : index === 2
                                    ? "bg-[#EAF6DC] text-[#2A5B10]"
                                    : "text-[#4C6B8A]",
                            )}
                          >
                            {index + 1}
                          </span>
                        </TableCell>
                        <TableCell className="whitespace-normal text-[#1B3B5F]">
                          {entry.full_name ?? "Sin nombre"}
                          {isCurrentProfile ? (
                            <span className="ml-1.5 rounded-full bg-[#257BC0] px-2 py-0.5 text-[11px] font-semibold text-white">
                              tú
                            </span>
                          ) : null}
                        </TableCell>
                        <TableCell className="text-right font-bold tabular-nums text-[#2A5B10]">
                          {pointsFormatter.format(entry.points ?? 0)}
                        </TableCell>
                        <TableCell className="text-right tabular-nums text-[#4C6B8A]">
                          {formatKg(entry.kg ?? 0)}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
            <CardWaveBottom variant="green" />
          </div>
        )}
      </section>
    </main>
  );
}
