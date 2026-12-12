"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { parseForm, toActionError, type ActionResult } from "@/lib/action-result";
import { requireProfile, requireRole } from "@/features/auth/queries";
import { reviewCollection, submitCollection } from "@/lib/rpc";
import { uploadEvidence } from "@/lib/storage";
import { createClient } from "@/lib/supabase/server";
import { reviewCollectionSchema, submitCollectionSchema } from "./schemas";

export async function submitCollectionAction(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  try {
    const profile = await requireRole("reciclador");
    const values = parseForm(submitCollectionSchema, formData);
    const db = await createClient();
    const { data: route } = await db.from("routes").select("offer_id").eq("id", values.route_id)
      .maybeSingle().throwOnError();
    if (route) {
      const { data: shipment } = await db.from("shipments").select("id").eq("offer_id", route.offer_id)
        .maybeSingle().throwOnError();
      if (shipment) throw new Error("La oferta ya tiene un lote enviado");
    }
    const photoUrl = values.photo ? await uploadEvidence(values.photo, profile.id) : undefined;
    await submitCollection({
      p_route: values.route_id,
      p_weight: values.weight_kg,
      p_material: values.material_type_id,
      p_condition: values.material_condition,
      p_origin: values.origin,
      p_photo: photoUrl,
    });
    revalidatePath("/organizacion/rutas");
    revalidatePath("/reciclador/rutas");
    revalidatePath("/reciclador/entrega");
    revalidatePath("/reciclador/progreso");
    revalidatePath("/empresa/mapa");
    revalidatePath("/reciclador/mapa");
    revalidatePath("/avistador/mapa");
    revalidatePath("/avistador/mis-reportes");
    revalidatePath("/empresa/ofertas");
    revalidatePath("/organizacion/ofertas");
    revalidatePath("/organizacion/entregas");
    revalidatePath("/impacto");
    return { ok: true, message: "Entrega registrada" };
  } catch (error) {
    unstable_rethrow(error);
    return toActionError(error);
  }
}

export async function reviewCollectionAction(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  try {
    await requireProfile();
    const values = parseForm(reviewCollectionSchema, formData);

    let pWeight: number | undefined;
    let pMaterial: number | undefined;
    let pCondition: typeof values.material_condition;

    if (values.approve) {
      const db = await createClient();
      const { data: current } = await db
        .from("collections")
        .select("declared_weight_kg, declared_material_type_id, declared_material_condition")
        .eq("id", values.collection_id)
        .maybeSingle()
        .throwOnError();

      if (current) {
        if (
          values.weight_kg !== undefined &&
          Number(values.weight_kg) !== Number(current.declared_weight_kg)
        ) {
          pWeight = values.weight_kg;
        }
        if (
          values.material_type_id !== undefined &&
          values.material_type_id !== current.declared_material_type_id
        ) {
          pMaterial = values.material_type_id;
        }
        if (
          values.material_condition !== undefined &&
          values.material_condition !== current.declared_material_condition
        ) {
          pCondition = values.material_condition;
        }
      }
    }

    await reviewCollection({
      p_collection: values.collection_id,
      p_approve: values.approve,
      p_weight: pWeight,
      p_material: pMaterial,
      p_condition: pCondition,
    });
    revalidatePath("/empresa/ofertas");
    revalidatePath("/organizacion/ofertas");
    revalidatePath("/organizacion/entregas");
    revalidatePath("/organizacion/lotes");
    revalidatePath("/organizacion/recicladores");
    revalidatePath("/reciclador/rutas");
    revalidatePath("/reciclador/entrega");
    revalidatePath("/reciclador/progreso");
    revalidatePath("/impacto");
    return { ok: true, message: values.approve ? "Entrega aprobada" : "Entrega rechazada" };
  } catch (error) {
    unstable_rethrow(error);
    return toActionError(error);
  }
}
