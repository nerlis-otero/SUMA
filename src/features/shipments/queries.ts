import { requireProfile } from "@/features/auth/queries";
import { createClient } from "@/lib/supabase/server";
import type { Tables } from "@/types/database";
import { listOrgOffers, type Material, type OfferWithProgress } from "@/features/offers/queries";
import { batchTraceSchema, type BatchTrace } from "./schemas";

export type { BatchTrace } from "./schemas";
export type Shipment = Tables<"shipments"> & {
  offer: Tables<"offers"> & { material: Material };
  organization: Pick<Tables<"organizations">, "name">;
};

const fields = "*, offer:offers!inner(*,material:material_types(category,presentation)), organization:organizations(name)";

/**
 * Ofertas con los kg aprobados completos y sin lote. Incluye las que aun tienen
 * entregas pendientes: ShippableOffers las muestra con el aviso de revisarlas
 * en vez del boton de enviar (ship_batch las rechaza desde 0005).
 */
export async function listShippableOffers(): Promise<OfferWithProgress[]> {
  const offers = await listOrgOffers();
  return offers.filter(
    (offer) =>
      offer.status === "en_proceso" &&
      !offer.shipment &&
      offer.approved_kg >= offer.quantity_kg,
  );
}

export async function listOrgShipments(): Promise<Shipment[]> {
  const { org_id } = await requireProfile();
  if (!org_id) return [];
  const db = await createClient();
  return (await db.from("shipments").select(fields).eq("org_id", org_id)
    .order("shipped_at", { ascending: false }).throwOnError()).data;
}

export async function listCompanyShipments(): Promise<Shipment[]> {
  const profile = await requireProfile();
  const db = await createClient();
  return (await db.from("shipments").select(fields).eq("offer.company_id", profile.id)
    .order("shipped_at", { ascending: false }).throwOnError()).data;
}

export async function getBatchTrace(code: string): Promise<BatchTrace | null> {
  const db = await createClient();
  const { data } = await db.rpc("get_batch_trace", { p_code: code }).throwOnError();
  if (data === null) return null;
  const result = batchTraceSchema.safeParse(data);
  if (!result.success) throw new Error("La trazabilidad del lote tiene un formato inesperado");
  return result.data;
}
