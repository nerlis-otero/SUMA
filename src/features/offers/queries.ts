import { requireProfile } from "@/features/auth/queries";
import { createClient } from "@/lib/supabase/server";
import type { Tables } from "@/types/database";

export type MaterialType = Tables<"material_types">;
export type Material = Pick<MaterialType, "category" | "presentation">;
export type Offer = Tables<"offers"> & {
  material: Material;
  company: Pick<Tables<"profiles">, "full_name" | "company_name">;
  shipment: Pick<Tables<"shipments">, "id" | "code" | "status"> | null;
  organization: Pick<Tables<"organizations">, "name"> | null;
};
export type OfferWithProgress = Offer & { approved_kg: number; pending_kg: number };

const offerFields = "*, material:material_types(category,presentation), company:profiles(full_name,company_name), shipment:shipments(id,code,status), organization:organizations(name)";

export async function listMaterialTypes(): Promise<MaterialType[]> {
  const db = await createClient();
  return (await db.from("material_types").select("*").order("category").order("presentation").throwOnError()).data;
}

// La vista agregada no garantiza una relación embebible en PostgREST.
async function withProgress(offers: Offer[]): Promise<OfferWithProgress[]> {
  if (!offers.length) return [];
  const db = await createClient();
  const { data } = await db.from("offer_progress").select("offer_id,approved_kg,pending_kg")
    .in("offer_id", offers.map(offer => offer.id)).throwOnError();
  const progress = new Map(data.map(row => [row.offer_id, row]));
  return offers.map(offer => {
    const row = progress.get(offer.id);
    return { ...offer, approved_kg: row?.approved_kg ?? 0, pending_kg: row?.pending_kg ?? 0 };
  });
}

export async function listCompanyOffers(): Promise<OfferWithProgress[]> {
  const profile = await requireProfile();
  const db = await createClient();
  const { data } = await db.from("offers").select(offerFields)
    .eq("company_id", profile.id).order("created_at", { ascending: false }).throwOnError();
  return withProgress(data);
}

export async function listAvailableOffers(): Promise<Offer[]> {
  const db = await createClient();
  return (await db.from("offers").select(offerFields).eq("status", "pendiente")
    .or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`)
    .order("created_at", { ascending: false }).throwOnError()).data;
}

export async function listOrgOffers(): Promise<OfferWithProgress[]> {
  const { org_id } = await requireProfile();
  if (!org_id) return [];
  const db = await createClient();
  const { data } = await db.from("offers").select(offerFields)
    .eq("accepted_by_org", org_id).order("created_at", { ascending: false }).throwOnError();
  return withProgress(data);
}

export async function getOffer(id: string): Promise<OfferWithProgress | null> {
  const db = await createClient();
  const { data } = await db.from("offers").select(offerFields).eq("id", id).maybeSingle().throwOnError();
  if (!data) return null;
  const [offer] = await withProgress([data]);
  return offer;
}
