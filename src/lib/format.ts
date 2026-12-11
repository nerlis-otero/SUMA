import type { Enums } from "@/types/database";

const copFormatter = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0,
});

const kgFormatter = new Intl.NumberFormat("es-CO", {
  maximumFractionDigits: 2,
});

const dateFormatter = new Intl.DateTimeFormat("es-CO", {
  timeZone: "America/Bogota",
  day: "2-digit",
  month: "short",
  year: "numeric",
});

/** Fecha de hoy en Bogota como YYYY-MM-DD. */
export function todayInBogota(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Bogota",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

/** Pesos colombianos sin decimales. */
export function formatCOP(n: number): string {
  return copFormatter.format(n);
}

/** Kilogramos con coma decimal: "12,5 kg". */
export function formatKg(n: number): string {
  return `${kgFormatter.format(n)} kg`;
}

/** Fecha corta es-CO a partir de un ISO; "" si no es valida. */
export function formatDate(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : dateFormatter.format(d);
}

export const OFFER_STATUS_LABELS: Record<Enums<"offer_status">, string> = {
  pendiente: "Pendiente",
  en_proceso: "En proceso",
  completada: "Completada",
  cancelada: "Cancelada",
};

export const MATERIAL_CONDITION_LABELS: Record<
  Enums<"material_condition">,
  string
> = {
  limpio: "Limpio",
  sucio: "Sucio",
  compactado: "Compactado",
  suelto: "Suelto",
};

export const ROUTE_STATUS_LABELS: Record<Enums<"route_status">, string> = {
  asignada: "Asignada",
  completada: "Completada",
};

export const REVIEW_STATUS_LABELS: Record<Enums<"review_status">, string> = {
  pendiente: "Pendiente",
  aprobada: "Aprobada",
  rechazada: "Rechazada",
};

export const SHIPMENT_STATUS_LABELS: Record<Enums<"shipment_status">, string> =
  {
    enviado: "Enviado",
    recibido: "Recibido",
  };

export const SPOT_STATUS_LABELS: Record<Enums<"spot_status">, string> = {
  reportado: "Reportado",
  asignado: "Asignado",
  recogido: "Recogido",
};
