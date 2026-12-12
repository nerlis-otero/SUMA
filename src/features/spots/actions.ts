"use server";

import { revalidatePath } from "next/cache";
import { redirect, unstable_rethrow } from "next/navigation";
import { parseForm, toActionError, type ActionResult } from "@/lib/action-result";
import { requireProfile, requireRole } from "@/features/auth/queries";
import { becomeCollector } from "@/lib/rpc";
import { uploadEvidence } from "@/lib/storage";
import { createClient } from "@/lib/supabase/server";
import { becomeCollectorSchema, reportSpotSchema } from "./schemas";

export async function reportSpotAction(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  try {
    const profile = await requireProfile();
    if (profile.role !== "avistador" && profile.role !== "reciclador") {
      throw new Error("Solo los avistadores y recicladores pueden reportar focos");
    }
    const values = parseForm(reportSpotSchema, formData);
    const photoUrl = values.photo ? await uploadEvidence(values.photo, profile.id) : undefined;
    const db = await createClient();
    await db.from("spots").insert({
      reporter_id: profile.id,
      title: values.title,
      description: values.description,
      lat: values.lat,
      lng: values.lng,
      material_type_id: values.material_type_id,
      est_kg: values.est_kg,
      photo_url: photoUrl,
    }).throwOnError();
    revalidatePath("/empresa/mapa");
    revalidatePath("/reciclador/mapa");
    revalidatePath("/avistador/mapa");
    revalidatePath("/avistador/mis-reportes");
    revalidatePath("/organizacion/rutas");
    return { ok: true, message: "Foco reportado. Ya aparece en el mapa." };
  } catch (error) {
    unstable_rethrow(error);
    return toActionError(error);
  }
}

export async function becomeCollectorAction(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  try {
    await requireRole("avistador");
    const values = parseForm(becomeCollectorSchema, formData);
    await becomeCollector({ p_org: values.kind === "miembro" ? values.org_id : undefined });
    revalidatePath("/", "layout");
  } catch (error) {
    unstable_rethrow(error);
    return toActionError(error);
  }
  redirect("/reciclador/rutas");
}
