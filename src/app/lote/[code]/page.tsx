// Trazabilidad PUBLICA del lote por codigo QR (RPC batch_trace via getBatchTrace). Sin sesion. RPC: ninguna.
import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";

import { CardWaveBottom } from "@/components/brand/BottleIcons";
import { SumaLogo, SUMA_LOGO_HEADER_CLASS } from "@/components/brand/SumaLogo";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { getBatchTrace } from "@/features/shipments/queries";
import {
  MATERIAL_CONDITION_LABELS,
  SHIPMENT_STATUS_LABELS,
  formatDate,
  formatKg,
} from "@/lib/format";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ code: string }>;
}): Promise<Metadata> {
  const { code } = await params;
  return { title: `Lote ${decodeURIComponent(code)} | SUMA` };
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-sm font-medium">{value}</dd>
    </div>
  );
}

export default async function Page({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const trace = await getBatchTrace(decodeURIComponent(code));
  if (!trace) notFound();

  const hdrs = await headers();
  const host = hdrs.get("x-forwarded-host") ?? hdrs.get("host") ?? "hackathon-econova.vercel.app";
  const proto =
    hdrs.get("x-forwarded-proto") ??
    (host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https");
  const loteUrl = `${proto}://${host}/lote/${encodeURIComponent(trace.code)}`;
  // La equivalencia en botellas solo vale para PET (1 kg ≈ 40 botellas de 600 ml).
  const isPet = trace.material.category === "PET";
  const bottles = Math.round(trace.total_kg * 40);
  const bottleText = new Intl.NumberFormat("es-CO").format(bottles);
  const firstItemAt = trace.items.reduce<string | null>(
    (min, item) => (min === null || item.created_at < min ? item.created_at : min),
    null,
  );
  const origins = [...new Set(trace.items.map((i) => i.origin).filter((o): o is string => Boolean(o)))];
  const steps = [
    {
      title: "Registrado en campo",
      date: firstItemAt,
      desc:
        trace.items.length === 0
          ? "Sin entregas registradas todavía."
          : `${trace.items.length} ${trace.items.length === 1 ? "entrega" : "entregas"}${origins.length ? ` · ${origins.join(", ")}` : ""}`,
      done: trace.items.length > 0,
    },
    {
      title: `Consolidado y enviado por ${trace.organization}`,
      date: trace.shipped_at,
      desc: `${formatKg(trace.total_kg)} salen hacia ${trace.company}.`,
      done: true,
    },
    {
      title: "Recibido en planta",
      date: trace.received_at,
      desc:
        trace.received_kg !== null
          ? `${formatKg(trace.received_kg)} recibidos por ${trace.company}.`
          : `Pendiente de confirmación de ${trace.company}.`,
      done: trace.status === "recibido",
    },
  ];
  const waText = encodeURIComponent(
    `Lote ${trace.code} de SUMA: ${formatKg(trace.total_kg)} de ${trace.material.category} · ${trace.material.presentation} recuperados en Cartagena por ${trace.organization}. Mira su trazabilidad: ${loteUrl}`,
  );

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-[#EDF6FD] via-[#F5FAFE] to-[#EDF6FD]">
      <div
        aria-hidden="true"
        className="h-1.5 w-full bg-gradient-to-r from-[#257BC0] via-[#3B9AD9] to-[#82BE37]"
      />
      <header className="border-b border-border/80 bg-white/95 shadow-[0_4px_20px_rgba(27,59,95,0.05)] backdrop-blur">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-3">
          <Link href="/">
            <SumaLogo markClassName={SUMA_LOGO_HEADER_CLASS} showSubtitle />
          </Link>
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-success">
            <svg viewBox="0 0 20 20" fill="none" className="size-4 shrink-0" aria-hidden="true">
              <path d="M4 10.5L8 14.5L16 6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Trazabilidad del lote
          </span>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-5 p-4 py-6">
        <Card className="relative overflow-hidden pb-0">
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#257BC0] to-[#82BE37]"
          />
          <CardHeader>
            <CardTitle className="flex flex-wrap items-center gap-2">
              <h1 className="font-mono text-lg font-bold text-foreground">
                <span className="sr-only">Lote </span>
                {trace.code}
              </h1>
              <Badge variant={trace.status === "recibido" ? "default" : "secondary"}>
                {SHIPMENT_STATUS_LABELS[trace.status]}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label="Recuperado por" value={trace.organization} />
              <Field label="Empresa receptora" value={trace.company} />
              <Field
                label="Material"
                value={`${trace.material.category} · ${trace.material.presentation}`}
              />
              <Field
                label="Estado pedido"
                value={MATERIAL_CONDITION_LABELS[trace.material.condition]}
              />
              <Field label="Kg enviados" value={formatKg(trace.total_kg)} />
              <Field
                label="Kg recibidos"
                value={
                  trace.received_kg === null
                    ? "Pendiente"
                    : formatKg(trace.received_kg)
                }
              />
              <Field label="Fecha de envío" value={formatDate(trace.shipped_at)} />
              <Field
                label="Fecha de recepción"
                value={trace.received_at ? formatDate(trace.received_at) : "Pendiente"}
              />
            </dl>

            <div className="mt-5 border-t border-[#E6F0FA] pt-4">
              <h2 className="text-sm font-bold text-foreground">Recorrido del lote</h2>
              <ol className="mt-3 space-y-4">
                {steps.map((step, i) => (
                  <li
                    key={step.title}
                    style={{ animationDelay: `${i * 160}ms` }}
                    className="suma-rise relative flex gap-3"
                  >
                    {i < steps.length - 1 ? (
                      <span
                        aria-hidden="true"
                        className="absolute top-10 left-[17px] h-full w-px bg-border"
                      />
                    ) : null}
                    <span
                      style={{ animationDelay: `${i * 160}ms` }}
                      className={cn(
                        "suma-pop z-10 grid size-9 shrink-0 place-items-center rounded-full text-xs font-bold",
                        step.done
                          ? "bg-success text-white"
                          : "bg-secondary text-primary ring-1 ring-border",
                      )}
                    >
                      {step.done ? (
                        <svg viewBox="0 0 20 20" fill="none" className="size-4" aria-hidden="true">
                          <path d="M4 10.5L8 14.5L16 6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      ) : (
                        i + 1
                      )}
                    </span>
                    <div className="min-w-0 pb-1">
                      <p className="text-sm font-semibold text-foreground">
                        {step.title}
                        {step.date ? (
                          <span className="font-normal text-muted-foreground">
                            {" · "}
                            {formatDate(step.date)}
                          </span>
                        ) : null}
                      </p>
                      <p className="text-sm text-muted-foreground">{step.desc}</p>
                    </div>
                  </li>
                ))}
              </ol>

              <p className="mt-4 rounded-2xl bg-[#F2FAEC] px-4 py-3 text-sm text-foreground ring-1 ring-[#CBE6B0]">
                {isPet ? (
                  <>
                    ≈ <strong>{bottleText} botellas PET de 600 ml</strong> que no llegaron al
                    mar Caribe.
                  </>
                ) : (
                  <>
                    <strong>{formatKg(trace.total_kg)} de plástico</strong> que no llegaron al
                    mar Caribe.
                  </>
                )}
                <span className="mt-0.5 block text-xs text-muted-foreground">
                  {isPet ? "Equivalencia referencial: 1 kg de PET ≈ 40 botellas. " : ""}
                  Es una constancia de trazabilidad, no una certificación ambiental.
                </span>
              </p>

              <div className="mt-4 flex flex-wrap gap-2 print:hidden">
                <Link
                  href={`/lote/${encodeURIComponent(trace.code)}/certificado`}
                  className={cn(buttonVariants({ variant: "brand" }), "rounded-full")}
                >
                  Ver constancia imprimible
                </Link>
                <a
                  href={`https://wa.me/?text=${waText}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(buttonVariants({ variant: "outline" }), "rounded-full")}
                >
                  Compartir por WhatsApp
                </a>
              </div>
            </div>
          </CardContent>
          <CardWaveBottom variant={trace.status === "recibido" ? "green" : "ocean"} />
        </Card>

        <section className="flex flex-col gap-2">
          <h2 className="text-base font-bold text-foreground">
            Entregas que componen el lote
          </h2>
          {trace.items.length === 0 ? (
            <p className="text-sm text-muted-foreground">Sin entregas registradas.</p>
          ) : (
            <ul className="flex flex-col gap-2.5">
              {trace.items.map((item, i) => (
                <li key={i}>
                  <Card size="sm">
                    <CardContent className="flex items-center gap-3">
                      {item.photo_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.photo_url}
                          alt="Foto de la entrega"
                          className="size-16 shrink-0 rounded-xl object-cover ring-1 ring-border"
                        />
                      ) : null}
                      <div className="flex min-w-0 flex-col gap-0.5 text-sm">
                        <span className="font-semibold text-foreground">
                          {formatKg(item.weight_kg)} · {item.category} ·{" "}
                          {item.presentation}
                        </span>
                        <span className="text-muted-foreground">
                          {item.origin ?? "Origen no indicado"}
                          {item.collector
                            ? ` · ${item.collector.trim().split(/\s+/)[0]}`
                            : ""}
                          {` · ${formatDate(item.created_at)}`}
                        </span>
                        {item.lat !== null && item.lng !== null ? (
                          <a
                            href={`https://www.google.com/maps?q=${item.lat},${item.lng}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-10 items-center font-medium text-primary underline underline-offset-4"
                          >
                            Ver en Google Maps
                          </a>
                        ) : null}
                      </div>
                    </CardContent>
                  </Card>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>

      <footer className="bg-primary py-4 text-center text-sm text-white">
        SUMA · Plástico recuperado de playas, canales y zonas turísticas de Cartagena
      </footer>
    </div>
  );
}
