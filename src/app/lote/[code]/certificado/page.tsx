// Certificado imprimible del lote: constancia de trazabilidad para empresa y organización.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { SumaLogo, SUMA_LOGO_DOCUMENT_CLASS } from "@/components/brand/SumaLogo";
import { BatchQr } from "@/features/shipments/components/batch-qr";
import { PrintButton } from "@/features/shipments/components/print-button";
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
  return { title: `Constancia del lote ${decodeURIComponent(code)} | SUMA` };
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{label}</dt>
      <dd className="mt-0.5 text-sm font-semibold text-foreground">{value}</dd>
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

  // La equivalencia en botellas solo vale para PET (1 kg ≈ 40 botellas de 600 ml).
  const isPet = trace.material.category === "PET";
  const bottles = Math.round(trace.total_kg * 40);
  const bottleText = new Intl.NumberFormat("es-CO").format(bottles);

  return (
    <div className="min-h-screen bg-[#EDF6FD] print:bg-white">
      <main className="mx-auto w-full max-w-3xl px-4 py-6 sm:py-10">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 print:hidden">
          <Link
            href={`/lote/${encodeURIComponent(trace.code)}`}
            className="text-sm font-semibold text-primary underline underline-offset-4"
          >
            ← Volver a la trazabilidad
          </Link>
          <PrintButton />
        </div>

        <article className="suma-rise rounded-3xl bg-white p-6 shadow-[0_14px_40px_rgba(27,59,95,0.09)] ring-1 ring-border print:rounded-none print:p-2 print:shadow-none print:ring-0 sm:p-8">
          <header className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-brand-lime pb-5">
            <SumaLogo markClassName={SUMA_LOGO_DOCUMENT_CLASS} />
            <div className="text-right">
              <p className="text-xs font-bold tracking-widest text-muted-foreground uppercase">
                Constancia de trazabilidad
              </p>
              <h1 className="mt-1 font-mono text-xl font-extrabold text-foreground">{trace.code}</h1>
              <p className="text-sm text-muted-foreground">{SHIPMENT_STATUS_LABELS[trace.status]}</p>
            </div>
          </header>

          <p className="mt-5 text-sm leading-relaxed text-foreground/85">
            SUMA certifica que este lote de plástico recuperado en Cartagena fue consolidado
            por la organización recicladora y entregado a la empresa transformadora.
          </p>

          <dl className="mt-6 grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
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
              value={trace.received_kg === null ? "Pendiente" : formatKg(trace.received_kg)}
            />
            <Field label="Fecha de envío" value={formatDate(trace.shipped_at)} />
            <Field
              label="Fecha de recepción"
              value={trace.received_at ? formatDate(trace.received_at) : "Pendiente"}
            />
          </dl>

          <div className="mt-6 rounded-2xl bg-[#F2FAEC] px-5 py-4 ring-1 ring-[#CBE6B0]">
            <p className="text-lg font-extrabold text-foreground">
              {isPet
                ? `≈ ${bottleText} botellas PET de 600 ml que no llegaron al mar Caribe`
                : `${formatKg(trace.total_kg)} de plástico que no llegaron al mar Caribe`}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {formatKg(trace.total_kg)} de plástico recuperado en Cartagena, con origen y
              entregas verificables en el QR de esta constancia.
              {isPet ? " Equivalencia referencial (1 kg ≈ 40 botellas)." : ""} No es una
              certificación ambiental.
            </p>
          </div>

          {trace.items.length > 0 ? (
            <section className="mt-6" aria-label="Entregas del lote">
              <h2 className="text-sm font-bold text-foreground">Entregas que componen el lote</h2>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[520px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-border text-xs text-muted-foreground uppercase">
                      <th scope="col" className="py-2 pr-3 font-semibold">Fecha</th>
                      <th scope="col" className="py-2 pr-3 font-semibold">Kg</th>
                      <th scope="col" className="py-2 pr-3 font-semibold">Material</th>
                      <th scope="col" className="py-2 pr-3 font-semibold">Origen</th>
                      <th scope="col" className="py-2 font-semibold">Recogido por</th>
                    </tr>
                  </thead>
                  <tbody>
                    {trace.items.map((item, i) => (
                      <tr key={i} className="border-b border-border/60">
                        <td className="py-2 pr-3 whitespace-nowrap">{formatDate(item.created_at)}</td>
                        <td className="py-2 pr-3 font-semibold whitespace-nowrap">{formatKg(item.weight_kg)}</td>
                        <td className="py-2 pr-3">
                          {item.category} · {item.presentation}
                        </td>
                        <td className="py-2 pr-3">{item.origin ?? "No indicado"}</td>
                        <td className="py-2">{item.collector?.trim().split(/\s+/)[0] ?? "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ) : null}

          <footer className="mt-8 flex flex-wrap items-center justify-between gap-5 border-t border-border pt-5">
            <div className="max-w-sm text-xs leading-relaxed text-muted-foreground">
              <p className="font-semibold text-foreground">SUMA · Reciclo y gano</p>
              <p className="mt-1">
                Economía circular del plástico en Cartagena. Verifica esta constancia
                escaneando el QR: verás cada entrega, su foto, origen y fechas.
              </p>
              <p className="mt-1">Emitido el {formatDate(new Date().toISOString())}.</p>
            </div>
            <BatchQr code={trace.code} size={112} showDownload={false} />
          </footer>
        </article>
      </main>
    </div>
  );
}
