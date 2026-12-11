"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { parseForm, toActionError, type ActionResult } from "@/lib/action-result";
import { requireProfile, requireRole } from "@/features/auth/queries";
import { offerIdSchema } from "@/features/offers/schemas";
import { confirmReceipt, shipBatch } from "@/lib/rpc";
import { createClient } from "@/lib/supabase/server";
import { confirmReceiptSchema } from "./schemas";

export async function shipBatchAction(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  try {
    await requireProfile();
    const values = parseForm(offerIdSchema, formData);
    const id = await shipBatch({ p_offer: values.offer_id });
    revalidatePath("/empresa/lotes");
    revalidatePath("/organizacion/lotes");
    revalidatePath("/empresa/ofertas");
    revalidatePath("/organizacion/ofertas");
    revalidatePath("/organizacion/rutas");
    revalidatePath("/organizacion/entregas");
    revalidatePath("/reciclador/rutas");
    revalidatePath("/reciclador/entrega");
    revalidatePath("/lote/[code]", "page");
    const db = await createClient();
    const { data } = await db.from("shipments").select("code").eq("id", id).single().throwOnError();
    return { ok: true, message: `Lote ${data.code} enviado` };
  } catch (error) {
    unstable_rethrow(error);
    return toActionError(error);
  }
}

export async function confirmReceiptAction(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  try {
    await requireRole("empresa");
    const values = parseForm(confirmReceiptSchema, formData);
    await confirmReceipt({ p_shipment: values.shipment_id, p_received_kg: values.received_kg });
    revalidatePath("/empresa/lotes");
    revalidatePath("/organizacion/lotes");
    revalidatePath("/empresa/ofertas");
    revalidatePath("/organizacion/ofertas");
    revalidatePath("/empresa/pago");
    revalidatePath("/reciclador/rutas");
    revalidatePath("/reciclador/entrega");
    revalidatePath("/impacto");
    revalidatePath("/lote/[code]", "page");
    return { ok: true, message: "Recepción confirmada" };
  } catch (error) {
    unstable_rethrow(error);
    return toActionError(error);
  }
}
