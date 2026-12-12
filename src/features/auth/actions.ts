"use server";

import { redirect } from "next/navigation";

import { isMapRoute } from "@/components/layout/map-route";
import { homeForRole, isOtherRoleArea } from "@/features/auth/roles";
import { signInSchema, signUpSchema } from "@/features/auth/schemas";
import { createClient } from "@/lib/supabase/server";

export type ActionResult = { ok: boolean; error?: string };

function text(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function translateAuthError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("invalid login credentials")) {
    return "Correo o contraseña incorrectos";
  }
  if (m.includes("already registered") || m.includes("already been registered")) {
    return "Ya existe una cuenta con este correo";
  }
  if (m.includes("password") && (m.includes("weak") || m.includes("least"))) {
    return "La contraseña es muy débil";
  }
  if (m.includes("email not confirmed")) {
    return "Debes confirmar tu correo antes de entrar";
  }
  if (m.includes("rate limit")) {
    return "Demasiados intentos, espera un momento";
  }
  return "No se pudo completar la operación. Intenta de nuevo";
}

export async function signIn(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = signInSchema.safeParse({
    email: text(formData, "email"),
    password: text(formData, "password"),
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0].message };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error || !data.user) {
    return { ok: false, error: translateAuthError(error?.message ?? "") };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", data.user.id)
    .single();
  if (!profile) {
    // Sesion huerfana (usuario sin perfil): cerrar para no dejar cookies que
    // reboten /login -> "/" en bucle. La cuenta debe repararse en el backend
    // o registrarse de nuevo.
    await supabase.auth.signOut();
    return {
      ok: false,
      error: "Esta cuenta no tiene perfil en SUMA. Regístrate de nuevo con este correo o usa otra cuenta.",
    };
  }

  const next = text(formData, "next");
  let safeNext = "";
  if (next.startsWith("/") && !next.includes("\\")) {
    try {
      const url = new URL(next, "http://local.invalid");
      // Tras el login no se aterriza en un mapa ni en el area de otro rol:
      // el "next" puede venir de cerrar sesion en el mapa o de otra cuenta.
      if (
        url.origin === "http://local.invalid" &&
        !isMapRoute(url.pathname) &&
        !isOtherRoleArea(url.pathname, profile.role)
      ) {
        safeNext = url.pathname + url.search;
      }
    } catch {
      safeNext = "";
    }
  }
  redirect(safeNext || homeForRole(profile.role));
}

export async function signUp(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = signUpSchema.safeParse({
    email: text(formData, "email"),
    password: text(formData, "password"),
    full_name: text(formData, "full_name"),
    phone: text(formData, "phone") || undefined,
    role: text(formData, "role"),
    subrole: text(formData, "subrole") || undefined,
    company_name: text(formData, "company_name") || undefined,
    invite_code: text(formData, "invite_code") || undefined,
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0].message };
  }
  const v = parsed.data;

  // Solo se envian los datos que aplican al rol; un invite_code vacio rompe el trigger.
  const isMember = v.role === "reciclador" && v.subrole === "miembro";
  const hasSubrole = v.role === "avistador" || v.role === "reciclador";

  const supabase = await createClient();
  if (isMember) {
    const { data: valid } = await supabase.rpc("invite_code_is_valid", {
      p_code: v.invite_code!,
    });
    if (!valid) {
      return {
        ok: false,
        error: "El código de invitación no es válido. Pídele uno nuevo a tu organización.",
      };
    }
  }

  const { data, error } = await supabase.auth.signUp({
    email: v.email,
    password: v.password,
    options: {
      data: {
        role: v.role,
        subrole: hasSubrole ? v.subrole : undefined,
        full_name: v.full_name,
        company_name: v.company_name || undefined,
        phone: v.phone || undefined,
        invite_code: isMember ? v.invite_code : undefined,
      },
    },
  });
  if (error) {
    return { ok: false, error: translateAuthError(error.message) };
  }

  if (data.session) {
    redirect(homeForRole(v.role));
  }
  return { ok: true, error: undefined };
}

export async function signOut(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
