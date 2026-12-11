import { z } from "zod";

export const assignRouteSchema = z.object({
  offer_id: z.uuid(),
  collector_id: z.uuid(),
  spot_id: z.uuid().optional(),
  notes: z.string().optional(),
});
