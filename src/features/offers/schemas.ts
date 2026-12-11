import { z } from "zod";
import { Constants } from "@/types/database";

export const materialId = z.coerce.number().int().positive();
export const condition = z.enum(Constants.public.Enums.material_condition);
export const kilograms = z.coerce.number().positive().max(99999999.99).multipleOf(0.01);
export const offerIdSchema = z.object({ offer_id: z.uuid() });
export const createOfferSchema = z.object({
  material_type_id: materialId,
  material_condition: condition,
  quantity_kg: kilograms,
  price_per_kg: z.coerce.number().int().positive().max(2147483647),
  delivery_conditions: z.string().optional(),
  expires_at: z.iso.date().optional(),
});
