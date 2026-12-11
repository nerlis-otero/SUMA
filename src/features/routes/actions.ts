"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { parseForm, toActionError, type ActionResult } from "@/lib/action-result";
import { requireProfile } from "@/features/auth/queries";
import { assignRoute } from "@/lib/rpc";
import { assignRouteSchema } from "./schemas";

export async function assignRouteAction(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  try {
    await requireProfile();
    const values = parseForm(assignRouteSchema, formData);
    await assignRoute({
      p_offer: values.offer_id,
      p_collector: values.collector_id,
      p_spot: values.spot_id,
      p_notes: values.notes,
    });
    revalidatePath("/organizacion/rutas");
    revalidatePath("/reciclador/rutas");
    revalidatePath("/reciclador/entrega");
    revalidatePath("/empresa/mapa");
    revalidatePath("/reciclador/mapa");
    revalidatePath("/avistador/mapa");
    revalidatePath("/avistador/mis-reportes");
    return { ok: true, message: "Ruta asignada" };
  } catch (error) {
    unstable_rethrow(error);
    return toActionError(error);
  }
}
