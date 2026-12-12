import { z } from "zod";
import { hasValidInviteFormat } from "@/features/auth/schemas";
import { kilograms, materialId } from "@/features/offers/schemas";

export const reportSpotSchema = z.object({
  title: z.string({ error: "Escribe un título" }).min(1, "Escribe un título"),
  description: z.string({ error: "Escribe la descripción como texto" }).optional(),
  lat: z.coerce
    .number({ error: "Marca la ubicación en el mapa" })
    .min(-90, "Marca la ubicación en el mapa")
    .max(90, "Marca la ubicación en el mapa"),
  lng: z.coerce
    .number({ error: "Marca la ubicación en el mapa" })
    .min(-180, "Marca la ubicación en el mapa")
    .max(180, "Marca la ubicación en el mapa"),
  material_type_id: materialId.optional(),
  est_kg: kilograms.optional(),
  photo: z.file({ error: "Adjunta una foto válida" }).optional(),
});

const inviteCodeField = z
  .string({ error: "El código de invitación es obligatorio" })
  .trim()
  .min(1, "El código de invitación es obligatorio")
  .refine(hasValidInviteFormat, "El código de invitación no es válido");

export const becomeCollectorSchema = z.discriminatedUnion(
  "kind",
  [
    z.object({ kind: z.literal("individual") }),
    z.object({
      kind: z.literal("miembro"),
      invite_code: inviteCodeField,
    }),
  ],
  { error: "Indica si recolectas de forma individual o como miembro" },
);

export const joinOrganizationSchema = z.object({
  invite_code: inviteCodeField,
});
