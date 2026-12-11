import { requireProfile } from "@/features/auth/queries";
import { createClient } from "@/lib/supabase/server";
import type { Tables } from "@/types/database";

export type MyPoints = { total: number; movements: Tables<"rewards_ledger">[] };
export type LeaderboardEntry = Tables<"leaderboard">;
export type ImpactStats = Tables<"impact_stats">;

export async function getMyPoints(): Promise<MyPoints> {
  const profile = await requireProfile();
  const db = await createClient();
  const { data } = await db.from("rewards_ledger").select("*").eq("profile_id", profile.id)
    .order("created_at", { ascending: false }).throwOnError();
  return { total: data.reduce((sum, row) => sum + row.points, 0), movements: data };
}

export async function getLeaderboard(): Promise<LeaderboardEntry[]> {
  const db = await createClient();
  return (await db.from("leaderboard").select("*").order("points", { ascending: false }).order("full_name").throwOnError()).data;
}

export async function getImpactStats(): Promise<ImpactStats> {
  const db = await createClient();
  return (await db.from("impact_stats").select("*").single().throwOnError()).data;
}
