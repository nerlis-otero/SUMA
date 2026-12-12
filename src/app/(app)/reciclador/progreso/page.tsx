// Progreso operativo del reciclador (RPC my_progress) y unión a organización si es individual.

import { z } from "zod";

import { CardWaveBottom } from "@/components/brand/BottleIcons";
import { StepEarnIcon } from "@/components/brand/SumaIcons";
import { CompanyPageHeader } from "@/components/layout/CompanyPageHeader";
import { requireProfile } from "@/features/auth/queries";
import { JoinOrganizationCard } from "@/features/spots/components/join-organization-card";
import { formatCOP, formatDate, formatKg } from "@/lib/format";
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
  const [profile, raw] = await Promise.all([requireProfile(), myProgress()]);
  const progress = progressSchema.parse(raw);

  const metrics = [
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
                {formatKg(progress.kg_approved)}
              </p>
            </div>
            <div className="border-l border-[#E6F0FA] pl-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#4C6B8A]">
                Valor generado
              </p>
              <p className="text-3xl font-extrabold text-[#2A5B10]">
                {formatCOP(progress.value_generated_cop)}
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

        <p className="border-t border-[#E6F0FA] px-6 py-3 text-xs text-[#4C6B8A]">
          Valor generado: kg aprobados por el precio por kg de cada oferta. No es un pago: la
          plataforma aún no define cuánto le corresponde a la organización.
        </p>
        <div className="border-t border-[#E6F0FA] px-6 py-3 text-sm text-[#4C6B8A]">
          Última entrega:{" "}
          <strong className="font-semibold text-[#1B3B5F]">
            {progress.last_delivery_at
              ? formatDate(progress.last_delivery_at)
              : "Sin entregas"}
          </strong>
        </div>
        <CardWaveBottom variant="green" />
      </article>

      {/* Grilla de indicadores */}
      <section aria-labelledby="indicadores" className="space-y-4">
        <h2 id="indicadores" className="text-lg font-bold text-[#1B3B5F]">
          Detalle de actividad
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {metrics.map((metric) => (
            <article
              key={metric.label}
              className="relative flex flex-col justify-between overflow-hidden rounded-3xl bg-white p-5 shadow-[0_10px_28px_rgba(27,59,95,0.06)] ring-1 ring-[#D5E6F5]"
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

      {profile.subrole === "individual" ? <JoinOrganizationCard /> : null}
    </main>
  );
}
