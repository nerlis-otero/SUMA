// Progreso operativo del reciclador (RPC my_progress) y unión a organización si es individual.

import { z } from "zod";



import { CardWaveBottom } from "@/components/brand/BottleIcons";
import { StepEarnIcon } from "@/components/brand/SumaIcons";
import { CompanyPageHeader } from "@/components/layout/CompanyPageHeader";
import { CountUp } from "@/components/motion/CountUp";
import { requireProfile } from "@/features/auth/queries";
import { listMyCollections } from "@/features/collections/queries";
import { JoinOrganizationCard } from "@/features/spots/components/join-organization-card";
import { formatCOP, formatDate, formatKg, todayInBogota } from "@/lib/format";
import { myProgress } from "@/lib/rpc";

const progressSchema = z.object({
  kg_approved: z.coerce.number(),
  kg_delivered: z.coerce.number(),
  routes_completed: z.coerce.number(),
  routes_assigned: z.coerce.number(),
  routes_open: z.coerce.number(),
  collections_pending: z.coerce.number(),
  collections_approved: z.coerce.number(),
  collections_rejected: z.coerce.number(),
  spots_collected: z.coerce.number(),
  spots_reported: z.coerce.number(),
  offers_contributed: z.coerce.number(),
  batches_shipped: z.coerce.number(),
  batches_received: z.coerce.number(),
  kg_in_received_batches: z.coerce.number(),
  last_delivery_at: z.string().nullable(),
  // 0009: kg aprobados x precio por kg de cada oferta. Es valor generado, no un pago.
  value_generated_cop: z.coerce.number().default(0),
  value_in_received_batches_cop: z.coerce.number().default(0),
});

export default async function Page() {
  const [profile, raw, collections] = await Promise.all([
    requireProfile(),
    myProgress(),
    listMyCollections(),
  ]);
  const progress = progressSchema.parse(raw);
  // Calculado en la base (my_progress, 0009) con los kg confirmados por la organizacion.
  const estimatedCOP = progress.value_generated_cop;

  // Tu semana: kg aprobados por ventana de 7 dias, racha e hito (100 kg), desde las entregas.
  const approved = collections.filter((c) => c.review === "aprobada");
  const DAY_MS = 86_400_000;
  const now = Date.parse(todayInBogota());
  const kgBetween = (from: number, to: number) =>
    approved
      .filter((c) => {
        const t = Date.parse(c.created_at);
        return t >= from && t < to;
      })
      .reduce((sum, c) => sum + Number(c.weight_kg), 0);
  const kgThisWeek = kgBetween(now - 7 * DAY_MS, now + DAY_MS);
  const kgPrevWeek = kgBetween(now - 14 * DAY_MS, now - 7 * DAY_MS);
  const deltaWeek = kgThisWeek - kgPrevWeek;
  let streak = 0;
  for (let i = 0; i < 52; i += 1) {
    const end = now - i * 7 * DAY_MS + (i === 0 ? DAY_MS : 0);
    if (kgBetween(end - 7 * DAY_MS, end) > 0) streak += 1;
    else break;
  }
  const approvedKgCollections = approved.reduce((sum, c) => sum + Number(c.weight_kg), 0);
  const avgPrice = approvedKgCollections > 0 ? estimatedCOP / approvedKgCollections : 0;
  const milestone = (Math.floor(progress.kg_approved / 100) + 1) * 100;
  const remainingKg = Math.max(0, milestone - progress.kg_approved);
  const milestonePct = Math.min(
    100,
    progress.kg_approved > 0 ? (progress.kg_approved / milestone) * 100 : 0,
  );

  const metrics = [
    {
      label: "Valor generado por tu material aprobado*",
      value: formatCOP(estimatedCOP),
      tone: "green" as const,
    },
    {
      label: "Kg aprobados",
      value: formatKg(progress.kg_approved),
      tone: "green" as const,
    },
    {
      label: "Kg entregados (incluye pendientes y rechazados)",
      value: formatKg(progress.kg_delivered),
      tone: "ocean" as const,
    },
    {
      label: "Kg tuyos que ya recibió una empresa",
      value: formatKg(progress.kg_in_received_batches),
      tone: "green" as const,
    },
    {
      label: "Valor de tus kg que ya recibió una empresa",
      value: formatCOP(progress.value_in_received_batches_cop),
      tone: "green" as const,
    },
    {
      label: "Rutas completadas / asignadas",
      value: `${progress.routes_completed} / ${progress.routes_assigned}`,
      tone: "ocean" as const,
    },
    {
      label: "Rutas por hacer",
      value: String(progress.routes_open),
      tone: "ocean" as const,
    },
    {
      label: "Focos recogidos",
      value: String(progress.spots_collected),
      tone: "green" as const,
    },
    {
      label: "Focos reportados",
      value: String(progress.spots_reported),
      tone: "ocean" as const,
    },
    {
      label: "Ofertas a las que aportaste",
      value: String(progress.offers_contributed),
      tone: "green" as const,
    },
    {
      label: "Lotes enviados y recibidos con tus entregas",
      value: `${progress.batches_shipped} enviados · ${progress.batches_received} recibidos`,
      tone: "ocean" as const,
    },
  ];

  return (
    <main className="space-y-8">
      <CompanyPageHeader
        title="Mi progreso"
        subtitle="Resumen real de tu recolección, entregas, focos recuperados y lotes recibidos por la industria."
      />

      {profile.subrole === "individual" ? <JoinOrganizationCard /> : null}

      {/* Tarjeta resumen superior */}
      <article className="overflow-hidden rounded-3xl bg-white shadow-[0_10px_30px_rgba(27,59,95,0.07)] ring-1 ring-[#D5E6F5]">
        <div className="flex flex-wrap items-center justify-between gap-4 p-6 pb-4">
          <div className="flex items-center gap-4">
            <StepEarnIcon className="size-16 shrink-0" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#4C6B8A]">
                Material aprobado
              </p>
              <p className="text-3xl font-extrabold text-[#1B3B5F]">
                <CountUp value={progress.kg_approved} format="kg" />
              </p>
              <p className="mt-1 text-sm font-semibold text-success">
                ≈ <CountUp value={estimatedCOP} format="cop" /> generados*
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 text-xs font-semibold">
            <span className="rounded-full bg-[#FFF6DF] px-3 py-1 text-[#8E5B00]">
              Pendientes: {progress.collections_pending}
            </span>
            <span className="rounded-full bg-[#EAF6DC] px-3 py-1 text-[#2A5B10]">
              Aprobadas: {progress.collections_approved}
            </span>
            <span className="rounded-full bg-[#FEECEC] px-3 py-1 text-[#B42318]">
              Rechazadas: {progress.collections_rejected}
            </span>
          </div>
        </div>

        <div className="border-t border-[#E6F0FA] px-6 py-3 text-sm text-[#4C6B8A]">
          <p className="mb-1 text-xs">
            *Estimado según el precio por kg de cada oferta y tus kg aprobados. El pago lo gestiona tu organización.
          </p>
          Última entrega:{" "}
          <strong className="font-semibold text-[#1B3B5F]">
            {progress.last_delivery_at
              ? formatDate(progress.last_delivery_at)
              : "Sin entregas"}
          </strong>
        </div>
        <CardWaveBottom variant="green" />
      </article>

      {/* Tu semana: ritmo reciente, racha e hito siguiente */}
      <section
        aria-labelledby="tu-semana"
        className="rounded-3xl bg-white p-6 shadow-[0_10px_30px_rgba(27,59,95,0.07)] ring-1 ring-[#D5E6F5]"
      >
        <h2 id="tu-semana" className="text-lg font-bold text-[#1B3B5F]">
          Tu semana
        </h2>
        <div className="mt-4 grid gap-5 sm:grid-cols-3">
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-wide text-[#4C6B8A] uppercase">
              Kg esta semana
            </p>
            <p className="mt-1 text-2xl font-extrabold text-[#1B3B5F]"><CountUp value={kgThisWeek} format="kg" /></p>
            <p className="mt-1 text-xs text-[#4C6B8A]">
              {kgPrevWeek === 0 && kgThisWeek > 0
                ? "Primera semana con entregas aprobadas registrada"
                : deltaWeek >= 0
                  ? `+${formatKg(deltaWeek)} frente a la semana pasada (${formatKg(kgPrevWeek)})`
                  : `${formatKg(Math.abs(deltaWeek))} menos que la semana pasada (${formatKg(kgPrevWeek)})`}
            </p>
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-wide text-[#4C6B8A] uppercase">Racha</p>
            <p className="mt-1 text-2xl font-extrabold text-[#1B3B5F]">
              {streak} {streak === 1 ? "semana" : "semanas"}
            </p>
            <p className="mt-1 text-xs text-[#4C6B8A]">con entregas aprobadas seguidas</p>
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-wide text-[#4C6B8A] uppercase">
              Próximo hito
            </p>
            <p className="mt-1 text-2xl font-extrabold text-[#1B3B5F]">{formatKg(milestone)}</p>
            <div
              role="progressbar"
              aria-label={`Progreso hacia ${formatKg(milestone)} aprobados`}
              aria-valuenow={Math.min(progress.kg_approved, milestone)}
              aria-valuemin={0}
              aria-valuemax={milestone}
              className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[#E6EFF8]"
            >
              <div
                className="suma-grow-x h-full rounded-full bg-gradient-to-r from-success to-success-dark transition-all"
                style={{ width: `${milestonePct}%` }}
              />
            </div>
            <p className="mt-1.5 text-xs text-[#4C6B8A]">
              Faltan {formatKg(remainingKg)}
              {avgPrice > 0 ? ` ≈ ${formatCOP(remainingKg * avgPrice)}` : ""}
            </p>
          </div>
        </div>
      </section>

      {/* Grilla de indicadores */}
      <section aria-labelledby="indicadores" className="space-y-4">
        <h2 id="indicadores" className="text-lg font-bold text-[#1B3B5F]">
          Detalle de actividad
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {metrics.map((metric, idx) => (
            <article
              key={metric.label}
              style={{ animationDelay: `${idx * 60}ms` }}
              className="suma-rise relative flex flex-col justify-between overflow-hidden rounded-3xl bg-white p-5 shadow-[0_10px_28px_rgba(27,59,95,0.06)] ring-1 ring-[#D5E6F5]"
            >
              <div
                aria-hidden="true"
                className={
                  metric.tone === "green"
                    ? "absolute inset-x-0 top-0 h-1 bg-[#82BE37]"
                    : "absolute inset-x-0 top-0 h-1 bg-[#257BC0]"
                }
              />
              <p className="text-sm font-medium text-[#4C6B8A]">{metric.label}</p>
              <p className="mt-2 text-2xl font-extrabold text-[#1B3B5F]">
                {metric.value}
              </p>
            </article>
          ))}
        </div>
      </section>

    </main>
  );
}
