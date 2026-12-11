// Trazabilidad PUBLICA del lote por codigo QR (RPC batch_trace via getBatchTrace). Sin sesion. RPC: ninguna.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
  return { title: `Lote ${decodeURIComponent(code)} | Reciclo y gano` };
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

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-4 p-4">
      <header>
        <Link href="/" className="text-lg font-semibold hover:underline">
          Reciclo y gano
        </Link>
      </header>

      <Card>
        <CardHeader>
          <CardTitle className="flex flex-wrap items-center gap-2">
            <span className="font-mono">{trace.code}</span>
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
              value={`${trace.material.category} - ${trace.material.presentation}`}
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
            <Field label="Fecha de envio" value={formatDate(trace.shipped_at)} />
            <Field
              label="Fecha de recepcion"
              value={trace.received_at ? formatDate(trace.received_at) : "Pendiente"}
            />
          </dl>
        </CardContent>
      </Card>

      <section className="flex flex-col gap-2">
        <h2 className="text-base font-semibold">Entregas que componen el lote</h2>
        {trace.items.length === 0 ? (
          <p className="text-sm text-muted-foreground">Sin entregas registradas.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {trace.items.map((item, i) => (
              <li key={i}>
                <Card size="sm">
                  <CardContent className="flex items-center gap-3">
                    {item.photo_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.photo_url}
                        alt="Foto de la entrega"
                        className="size-16 shrink-0 rounded-md object-cover"
                      />
                    ) : null}
                    <div className="flex min-w-0 flex-col gap-0.5 text-sm">
                      <span className="font-medium">
                        {formatKg(item.weight_kg)} · {item.category} -{" "}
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
                          className="text-primary underline"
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

      <footer className="text-center text-sm text-muted-foreground">
        Plastico recuperado de playas, canales y zonas turisticas de Cartagena
      </footer>
    </main>
  );
}
