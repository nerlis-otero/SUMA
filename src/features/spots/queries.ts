import { requireProfile } from "@/features/auth/queries";
import { createClient } from "@/lib/supabase/server";
import type { Tables } from "@/types/database";
import type { Material } from "@/features/offers/queries";

export type MapSpot = Pick<Tables<"spots">, "id" | "title" | "lat" | "lng" | "status"> & { material: Material | null };
export type Spot = Tables<"spots"> & { material: Material | null };

export async function listSpots(): Promise<MapSpot[]> {
  const db = await createClient();
  return (await db.from("spots").select("id,title,lat,lng,status,material:material_types(category,presentation)")
    .order("created_at", { ascending: false }).throwOnError()).data;
}

export async function listMySpots(): Promise<Spot[]> {
  const profile = await requireProfile();
  const db = await createClient();
  return (await db.from("spots").select("*,material:material_types(category,presentation)")
    .eq("reporter_id", profile.id).order("created_at", { ascending: false }).throwOnError()).data;
}
