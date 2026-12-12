// Informe de aprovechamiento de la empresa para su plan de responsabilidad
// extendida del productor (Resolucion 1407 de 2018). Solo lectura: agrega los
// lotes que la empresa recibio (listCompanyShipments, bajo RLS). RPC: ninguna.
import Link from "next/link";

import { SumaLogo, SUMA_LOGO_DOCUMENT_CLASS } from "@/components/brand/SumaLogo";
import { CompanyPageHeader } from "@/components/layout/CompanyPageHeader";
import { EmptyState } from "@/components/feedback/EmptyState";
import { buttonVariants } from "@/components/ui/button";
import { getCurrentProfile } from "@/features/auth/queries";
import { PrintButton } from "@/features/shipments/components/print-button";
import { listCompanyShipments } from "@/features/shipments/queries";
import { formatDate, formatKg } from "@/lib/format";
import { cn } from "@/lib/utils";

// Meta de aprovechamiento de envases y empaques para 2026 (Res. 1407 de 2018, art. 9).
const REP_GOAL_RATE = 0.2;

function parseMarketKg(raw: string | string[] | undefined): number | null {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (!value) return null;
  const n = Number(value.replace(/\./g, "").replace(",", "."));
  return Number.isFinite(n) && n > 0 ? n : null;
}

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-2xl bg-[#F5FAFF] px-4 py-3 ring-1 ring-border">
      <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{label}</p>
      <p className="mt-1 text-2xl font-extrabold text-foreground">{value}</p>
      {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ mercado?: string | string[] }>;
}) {
  const [{ mercado }, shipments, profile] = await Promise.all([
    searchParams,
    listCompanyShipments(),
    getCurrentProfile(),
  ]);
  const marketKg = parseMarketKg(mercado);

  const received = shipments.filter((s) => s.status === "recibido");
  const inTransit = shipments.filter((s) => s.status === "enviado");
  const receivedKg = received.reduce((sum, s) => sum + (s.received_kg ?? s.total_kg), 0);
  const transitKg = inTransit.reduce((sum, s) => sum + s.total_kg, 0);
  const orgCount = new Set(received.map((s) => s.org_id)).size;

  const byMaterial = new Map<string, { label: string; lots: number; kg: number }>();
  for (const s of received) {
    const label = `${s.offer.material.category} · ${s.offer.material.presentation}`;
    const row = byMaterial.get(label) ?? { label, lots: 0, kg: 0 };
    row.lots += 1;
    row.kg += s.received_kg ?? s.total_kg;
    byMaterial.set(label, row);
  }
  const materials = [...byMaterial.values()].sort((a, b) => b.kg - a.kg);

  const goalKg = marketKg === null ? null : marketKg * REP_GOAL_RATE;
  const goalPct = goalKg === null ? null : Math.min(100, (receivedKg / goalKg) * 100);
  const pctText = (n: number) =>
    new Intl.NumberFormat("es-CO", { maximumFractionDigits: 1 }).format(n);

  return (
    <main className="space-y-6" data-print-report>
      <div className="print:hidden">
        <CompanyPageHeader
          title="Informe de aprovechamiento"
          subtitle="Kg de plástico recuperado y recibido en tu planta, con trazabilidad por lote. Úsalo como soporte de tu plan de responsabilidad extendida del productor (REP)."
          action={<PrintButton />}
        />
      </div>

      {received.length === 0 && inTransit.length === 0 ? (
        <EmptyState
          title="Aún no hay lotes para el informe"
          description="Cuando confirmes la recepción de un lote, sus kilos aparecerán aquí agrupados por material."
        />
      ) : (
        <article className="suma-rise space-y-6 rounded-3xl bg-white p-6 shadow-[0_14px_40px_rgba(27,59,95,0.09)] ring-1 ring-border print:rounded-none print:p-0 print:shadow-none print:ring-0 sm:p-8">
          <header className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-brand-lime pb-5">
            <SumaLogo markClassName={SUMA_LOGO_DOCUMENT_CLASS} />
            <div className="text-right">
              <p className="text-xs font-bold tracking-widest text-muted-foreground uppercase">
                Informe de aprovechamiento
              </p>
              <h2 className="mt-1 text-lg font-extrabold text-foreground">
                {profile?.full_name ?? "Empresa"}
              </h2>
              <p className="text-sm text-muted-foreground">
                Emitido el {formatDate(new Date().toISOString())}
              </p>
            </div>
          </header>

          <div className="grid gap-3 sm:grid-cols-3">
            <Stat label="Kg recibidos" value={formatKg(receivedKg)} hint={`${received.length} ${received.length === 1 ? "lote" : "lotes"} con recepción confirmada`} />
            <Stat label="En camino" value={formatKg(transitKg)} hint={`${inTransit.length} ${inTransit.length === 1 ? "lote enviado" : "lotes enviados"}`} />
            <Stat label="Organizaciones aliadas" value={String(orgCount)} hint="de recicladores de Cartagena" />
          </div>

          <section className="rounded-2xl bg-[#F2FAEC] p-5 ring-1 ring-[#CBE6B0]" aria-label="Meta REP">
            <h3 className="font-bold text-foreground">Avance frente a la meta REP 2026</h3>
            <p className="mt-1 text-sm text-foreground/80">
              La Resolución 1407 de 2018 fija para 2026 una meta de aprovechamiento del 20 % de los
              envases y empaques que pusiste en el mercado en el año base.
            </p>
            <form method="get" className="mt-3 flex flex-wrap items-end gap-2 print:hidden">
              <label className="text-sm">
                <span className="block font-medium text-foreground">Kg de envases puestos en el mercado</span>
                <input
                  name="mercado"
                  inputMode="decimal"
                  defaultValue={marketKg ?? ""}
                  placeholder="Ej. 5000"
                  className="mt-1 h-11 w-44 rounded-xl border border-border bg-white px-3 text-sm"
                />
              </label>
              <button type="submit" className={cn(buttonVariants({ variant: "success" }), "rounded-full")}>
                Calcular
              </button>
            </form>
            {goalKg !== null && goalPct !== null ? (
              <div className="mt-4">
                <div className="flex justify-between text-sm font-semibold text-foreground">
                  <span>
                    {formatKg(receivedKg)} de {formatKg(goalKg)} (meta)
                  </span>
                  <span>{pctText(goalPct)} %</span>
                </div>
                <div
                  className="mt-2 h-3 overflow-hidden rounded-full bg-white ring-1 ring-[#CBE6B0]"
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(goalPct)}
                  aria-label="Avance de la meta REP"
                >
                  <div className="h-full rounded-full bg-success" style={{ width: `${goalPct}%` }} />
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  {goalPct >= 100
                    ? "Con el material recibido por SUMA ya cubres la meta."
                    : `Te faltan ${formatKg(goalKg - receivedKg)} para la meta. Publica una oferta y las organizaciones lo recogen por ti.`}
                </p>
              </div>
            ) : null}
          </section>

          {materials.length > 0 ? (
            <section aria-label="Kg por material">
              <h3 className="text-sm font-bold text-foreground">Kg recibidos por material</h3>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[420px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-border text-xs text-muted-foreground uppercase">
                      <th scope="col" className="py-2 pr-3 font-semibold">Material</th>
                      <th scope="col" className="py-2 pr-3 font-semibold">Lotes</th>
                      <th scope="col" className="py-2 font-semibold">Kg recibidos</th>
                    </tr>
                  </thead>
                  <tbody>
                    {materials.map((m) => (
                      <tr key={m.label} className="border-b border-border/60">
                        <td className="py-2 pr-3">{m.label}</td>
                        <td className="py-2 pr-3">{m.lots}</td>
                        <td className="py-2 font-semibold">{formatKg(m.kg)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ) : null}

          {received.length > 0 ? (
            <section aria-label="Lotes recibidos">
              <h3 className="text-sm font-bold text-foreground">Lotes con trazabilidad verificable</h3>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[560px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-border text-xs text-muted-foreground uppercase">
                      <th scope="col" className="py-2 pr-3 font-semibold">Lote</th>
                      <th scope="col" className="py-2 pr-3 font-semibold">Recibido</th>
                      <th scope="col" className="py-2 pr-3 font-semibold">Organización</th>
                      <th scope="col" className="py-2 pr-3 font-semibold">Material</th>
                      <th scope="col" className="py-2 font-semibold">Kg</th>
                    </tr>
                  </thead>
                  <tbody>
                    {received.map((s) => (
                      <tr key={s.id} className="border-b border-border/60">
                        <td className="py-2 pr-3 font-mono font-semibold whitespace-nowrap">
                          <Link href={`/lote/${encodeURIComponent(s.code)}`} className="text-primary underline underline-offset-4">
                            {s.code}
                          </Link>
                        </td>
                        <td className="py-2 pr-3 whitespace-nowrap">
                          {s.received_at ? formatDate(s.received_at) : "—"}
                        </td>
                        <td className="py-2 pr-3">{s.organization.name}</td>
                        <td className="py-2 pr-3">{s.offer.material.category}</td>
                        <td className="py-2 font-semibold whitespace-nowrap">
                          {formatKg(s.received_kg ?? s.total_kg)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                Cada código abre la trazabilidad pública del lote: entregas, fotos, origen y fechas.
              </p>
            </section>
          ) : null}

          <footer className="border-t border-border pt-4 text-xs leading-relaxed text-muted-foreground">
            Este informe resume la trazabilidad registrada en SUMA y sirve como soporte operativo.
            No es una certificación ambiental ni reemplaza el reporte oficial ante la autoridad.
          </footer>
        </article>
      )}
    </main>
  );
}
