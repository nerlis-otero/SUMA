import { z } from "zod";
import { condition } from "@/features/offers/schemas";
import { Constants } from "@/types/database";

export const confirmReceiptSchema = z.object({
  shipment_id: z.uuid(),
  received_kg: z.coerce.number().nonnegative().max(99999999.99).multipleOf(0.01).optional(),
});

const material = z.object({
  category: z.string(),
  presentation: z.string(),
  condition,
});

export const batchTraceSchema = z.object({
  code: z.string(),
  status: z.enum(Constants.public.Enums.shipment_status),
  total_kg: z.number(),
  received_kg: z.number().nullable(),
  shipped_at: z.string(),
  received_at: z.string().nullable(),
  organization: z.string(),
  company: z.string(),
  offer_quantity_kg: z.number(),
  material,
  items: z.array(material.extend({
    weight_kg: z.number(),
    origin: z.string().nullable(),
    photo_url: z.string().nullable(),
    collector: z.string().nullable(),
    created_at: z.string(),
    lat: z.number().nullable(),
    lng: z.number().nullable(),
  })),
});

export type BatchTrace = z.infer<typeof batchTraceSchema>;
