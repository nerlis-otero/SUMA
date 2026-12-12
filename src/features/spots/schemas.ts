import { z } from "zod";
import { hasValidInviteFormat } from "@/features/auth/schemas";
import { kilograms, materialId } from "@/features/offers/schemas";

export const reportSpotSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  lat: z.coerce.number().min(-90).max(90),
  lng: z.coerce.number().min(-180).max(180),
  material_type_id: materialId.optional(),
  est_kg: kilograms.optional(),
  photo: z.file().optional(),
});

const inviteCodeField = z
  .string()
  .trim()
  .min(1, "El código de invitación es obligatorio")
  .refine(hasValidInviteFormat, "El código de invitación no es válido");

export const becomeCollectorSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("individual") }),
  z.object({
    kind: z.literal("miembro"),
    invite_code: inviteCodeField,
  }),
]);

export const joinOrganizationSchema = z.object({
  invite_code: inviteCodeField,
});
