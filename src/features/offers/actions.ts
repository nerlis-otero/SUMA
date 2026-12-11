"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { parseForm, toActionError, type ActionResult } from "@/lib/action-result";
import { requireProfile, requireRole } from "@/features/auth/queries";
import { acceptOffer } from "@/lib/rpc";
import { createClient } from "@/lib/supabase/server";
import { createOfferSchema, offerIdSchema } from "./schemas";

export async function createOfferAction(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  try {
    const profile = await requireRole("empresa");
    const values = parseForm(createOfferSchema, formData);
    const db = await createClient();
    await db.from("offers").insert({
      ...values,
      company_id: profile.id,
      expires_at: values.expires_at ? `${values.expires_at}T23:59:59.999-05:00` : null,
    }).throwOnError();
    revalidatePath("/empresa/ofertas");
    revalidatePath("/organizacion/ofertas");
    return { ok: true, message: "Oferta publicada" };
  } catch (error) {
    unstable_rethrow(error);
    return toActionError(error);
  }
}

export async function cancelOfferAction(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  try {
    const profile = await requireRole("empresa");
    const values = parseForm(offerIdSchema, formData);
    const db = await createClient();
    const { data } = await db.from("offers").update({ status: "cancelada" }).eq("id", values.offer_id)
      .eq("company_id", profile.id).eq("status", "pendiente").select("id").maybeSingle().throwOnError();
    if (!data) throw new Error("La oferta ya no está pendiente o no te pertenece");
    revalidatePath("/empresa/ofertas");
    revalidatePath("/organizacion/ofertas");
    return { ok: true, message: "Oferta cancelada" };
  } catch (error) {
    unstable_rethrow(error);
    return toActionError(error);
  }
}

export async function acceptOfferAction(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  try {
    await requireProfile();
    const values = parseForm(offerIdSchema, formData);
    await acceptOffer({ p_offer: values.offer_id });
    revalidatePath("/empresa/ofertas");
    revalidatePath("/organizacion/ofertas");
    revalidatePath("/organizacion/rutas");
    return { ok: true, message: "Oferta aceptada" };
  } catch (error) {
    unstable_rethrow(error);
    return toActionError(error);
  }
}
