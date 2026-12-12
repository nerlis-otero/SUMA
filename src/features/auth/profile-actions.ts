"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { parseForm, toActionError, type ActionResult } from "@/lib/action-result";
import { z } from "zod";
import { requireProfile } from "@/features/auth/queries";
import { editsCompanyName } from "@/features/auth/roles";
import { createClient } from "@/lib/supabase/server";

const profileSchema = z.object({
  full_name: z.string({ error: "El nombre es obligatorio" }).min(1, "El nombre es obligatorio"),
  company_name: z.string({ error: "Escribe el nombre como texto" }).optional(),
  phone: z.string({ error: "Escribe el teléfono como texto" }).optional(),
});

export async function updateProfileAction(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  try {
    const profile = await requireProfile();
    const values = parseForm(profileSchema, formData);
    const db = await createClient();
    await db.from("profiles").update({
      full_name: values.full_name,
      company_name:
        editsCompanyName(profile) && formData.has("company_name")
          ? values.company_name ?? null
          : undefined,
      phone: formData.has("phone") ? values.phone ?? null : undefined,
    }).eq("id", profile.id).select("id").single().throwOnError();
    revalidatePath("/", "layout");
    return { ok: true, message: "Perfil actualizado" };
  } catch (error) {
    unstable_rethrow(error);
    return toActionError(error);
  }
}
