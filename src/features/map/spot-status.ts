import type { Enums } from "@/types/database";

export const SPOT_STATUSES = ["reportado", "asignado", "recogido"] as const;

export const SPOT_STATUS_COLORS: Record<Enums<"spot_status">, string> = {
  reportado: "#dc2626",
  asignado: "#d97706",
  recogido: "#16a34a",
};
