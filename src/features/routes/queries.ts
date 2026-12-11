import { requireProfile } from "@/features/auth/queries";
import { createClient } from "@/lib/supabase/server";
import type { Tables } from "@/types/database";
import type { Profile } from "@/features/auth/queries";
import type { Material } from "@/features/offers/queries";

export function canManageOrg(profile: Profile): boolean {
  return profile.org_id != null && (profile.role === "organizacion" ||
    (profile.role === "reciclador" && profile.subrole === "individual"));
}

export type Collector = Pick<Profile, "id" | "full_name" | "subrole">;
export type Route = Tables<"routes"> & {
  collector: Collector;
  offer: Tables<"offers"> & { material: Material };
  spot: Tables<"spots"> | null;
};

const fields = "*, collector:profiles(id,full_name,subrole), offer:offers(*,material:material_types(category,presentation)), spot:spots(*)";

export async function listOrgRoutes(): Promise<Route[]> {
  const { org_id } = await requireProfile();
  if (!org_id) return [];
  const db = await createClient();
  return (await db.from("routes").select(fields).eq("org_id", org_id)
    .order("created_at", { ascending: false }).throwOnError()).data;
}

export async function listMyRoutes(): Promise<Route[]> {
  const profile = await requireProfile();
  const db = await createClient();
  return (await db.from("routes").select(fields).eq("collector_id", profile.id)
    .order("created_at", { ascending: false }).throwOnError()).data;
}

export async function listOrgCollectors(): Promise<Collector[]> {
  const { org_id } = await requireProfile();
  if (!org_id) return [];
  const db = await createClient();
  return (await db.from("profiles").select("id,full_name,subrole").eq("org_id", org_id)
    .eq("role", "reciclador").order("full_name").throwOnError()).data;
}
