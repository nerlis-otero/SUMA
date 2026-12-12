import { z } from "zod";
import { condition, kilograms, materialId } from "@/features/offers/schemas";

export const submitCollectionSchema = z.object({
  route_id: z.uuid({ error: "Selecciona una ruta" }),
  weight_kg: kilograms,
  material_type_id: materialId,
  material_condition: condition,
  origin: z.string({ error: "Escribe el origen como texto" }).optional(),
  photo: z.file({ error: "Adjunta una foto válida" }).optional(),
});

export const reviewCollectionSchema = z.object({
  collection_id: z.uuid({ error: "No se encontró la recolección" }),
  approve: z
    .enum(["true", "false"], { error: "Indica si apruebas o rechazas la recolección" })
    .transform((value) => value === "true"),
  weight_kg: kilograms.optional(),
  material_type_id: materialId.optional(),
  material_condition: condition.optional(),
});
