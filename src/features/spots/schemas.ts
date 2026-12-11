import { z } from "zod";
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

export const becomeCollectorSchema = z.object({ org_id: z.uuid().optional() });
