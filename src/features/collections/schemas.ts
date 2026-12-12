import { z } from "zod";
import { condition, kilograms, materialId } from "@/features/offers/schemas";

export const submitCollectionSchema = z.object({
  route_id: z.uuid(),
  weight_kg: kilograms,
  material_type_id: materialId,
  material_condition: condition,
  origin: z.string().optional(),
  photo: z.file().optional(),
});

export const reviewCollectionSchema = z.object({
  collection_id: z.uuid(),
  approve: z.enum(["true", "false"]).transform((value) => value === "true"),
  weight_kg: kilograms.optional(),
  material_type_id: materialId.optional(),
  material_condition: condition.optional(),
});
