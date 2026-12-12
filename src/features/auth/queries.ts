import { redirect } from "next/navigation";
import { cache } from "react";

import { homeForRole, type UserRole } from "@/features/auth/roles";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

/**
 * Perfil sin el telefono: desde 0012 solo su dueno lo lee, con myPhone().
 * Se piden columnas explicitas porque select("*") sobre profiles falla.
 */
export type Profile = Omit<Database["public"]["Tables"]["profiles"]["Row"], "phone">;
const PROFILE_COLUMNS = "id,role,subrole,full_name,company_name,org_id,created_at";

export const getCurrentProfile = cache(async (): Promise<Profile | null> => {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    return null;
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return null;
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select(PROFILE_COLUMNS)
    .eq("id", user.id)
    .maybeSingle();
  if (!profileError) {
    return profile;
  }

  // Fallback sin `phone`: la BD actual deniega SELECT sobre esa columna al rol
  // authenticated (42501) y cualquier select("*") tumba el perfil completo
  // (login -> panel -> /login en bucle). Se reintenta con las columnas utiles
  // y phone queda null hasta que backend decida el permiso (ver AGENTS).
  const { data: fallback, error: fallbackError } = await supabase
    .from("profiles")
    .select("id,role,subrole,full_name,company_name,org_id,created_at")
    .eq("id", user.id)
    .maybeSingle();
  if (fallbackError) {
    console.error("[auth] No se pudo leer el perfil:", fallbackError.message);
    return null;
  }

  return fallback ? { ...fallback, phone: null } : null;
});

export async function requireProfile(): Promise<Profile> {
  const profile = await getCurrentProfile();
  if (!profile) {
    redirect("/login");
  }

  return profile;
}

export async function requireRole(role: UserRole): Promise<Profile> {
  const profile = await requireProfile();
  if (profile.role !== role) {
    redirect(homeForRole(profile.role));
  }

  return profile;
}
