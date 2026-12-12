import { z } from "zod";

export const assignRouteSchema = z.object({
  offer_id: z.uuid({ error: "Selecciona una oferta" }),
  collector_id: z.uuid({ error: "Selecciona un reciclador" }),
  spot_id: z.uuid({ error: "Selecciona un punto válido" }).optional(),
  notes: z.string({ error: "Escribe las notas como texto" }).optional(),
});
