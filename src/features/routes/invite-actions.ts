"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { z } from "zod";

import { requireRole } from "@/features/auth/queries";
import { parseForm, toActionError, type ActionResult } from "@/lib/action-result";
import { createInvite, revokeInvite } from "@/lib/rpc";

export type CreateInviteResult = ActionResult & {
  code?: string;
  expiresAt?: string;
};

const createdInviteSchema = z.object({
  code: z.string(),
  expires_at: z.string(),
});

const revokeInviteSchema = z.object({
  code: z
    .string({ error: "No se encontró el código de invitación" })
    .trim()
    .min(1, "No se encontró el código de invitación"),
});

export async function createInviteAction(
  _prev: CreateInviteResult,
): Promise<CreateInviteResult> {
  void _prev;
  try {
    await requireRole("organizacion");
    const raw = await createInvite();
    const { code, expires_at } = createdInviteSchema.parse(raw);
    revalidatePath("/organizacion/recicladores");
    return {
      ok: true,
      message: "Invitación generada",
      code,
      expiresAt: expires_at,
    };
  } catch (error) {
    unstable_rethrow(error);
    return toActionError(error);
  }
}

export async function revokeInviteAction(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  try {
    await requireRole("organizacion");
    const { code } = parseForm(revokeInviteSchema, formData);
    await revokeInvite({ p_code: code });
    revalidatePath("/organizacion/recicladores");
    return { ok: true, message: "Invitación anulada" };
  } catch (error) {
    unstable_rethrow(error);
    return toActionError(error);
  }
}
