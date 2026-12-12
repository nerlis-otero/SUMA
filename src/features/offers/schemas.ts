import { z } from "zod";
import { todayInBogota } from "@/lib/format";
import { Constants } from "@/types/database";

export const materialId = z.coerce
  .number({ error: "Elige un material" })
  .int("Elige un material")
  .positive("Elige un material");
export const condition = z.enum(Constants.public.Enums.material_condition, {
  error: "Elige el estado del material",
});
export const kilograms = z.coerce
  .number({ error: "Ingresa un peso válido en kg" })
  .positive("El peso debe ser mayor que 0")
  .max(99999999.99, "El peso es demasiado alto")
  .multipleOf(0.01, "Usa máximo dos decimales");
export const offerIdSchema = z.object({
  offer_id: z.uuid({ error: "No se encontró la oferta" }),
});
export const createOfferSchema = z.object({
  material_type_id: materialId,
  material_condition: condition,
  quantity_kg: kilograms,
  price_per_kg: z.coerce
    .number({ error: "Ingresa un precio válido" })
    .int("El precio debe ser un número entero")
    .positive("El precio debe ser mayor que 0")
    .max(2147483647, "El precio es demasiado alto"),
  delivery_conditions: z
    .string({ error: "Escribe las condiciones de entrega como texto" })
    .optional(),
  expires_at: z.iso
    .date({ error: "Ingresa una fecha válida" })
    .refine((date) => date >= todayInBogota(), "El plazo no puede estar en el pasado")
    .optional(),
});
