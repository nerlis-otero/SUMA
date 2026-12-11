import { requireProfile } from "@/features/auth/queries";
import { createClient } from "@/lib/supabase/server";
import type { Tables } from "@/types/database";
import type { Material } from "@/features/offers/queries";

export type Collection = Tables<"collections"> & {
  collector: Pick<Tables<"profiles">, "id" | "full_name">;
  material: Material;
  offer: Tables<"offers">;
};
export type Review = Collection["review"];
const fields = "*, collector:profiles(id,full_name), material:material_types(category,presentation), offer:offers(*)";

export async function listOrgCollections(review?: Review): Promise<Collection[]> {
  const { org_id } = await requireProfile();
  if (!org_id) return [];
  const db = await createClient();
  let query = db.from("collections").select(fields).eq("org_id", org_id);
  if (review) query = query.eq("review", review);
  return (await query.order("created_at", { ascending: false }).throwOnError()).data;
}

export async function listMyCollections(): Promise<Collection[]> {
  const profile = await requireProfile();
  const db = await createClient();
  return (await db.from("collections").select(fields).eq("collector_id", profile.id)
    .order("created_at", { ascending: false }).throwOnError()).data;
}
