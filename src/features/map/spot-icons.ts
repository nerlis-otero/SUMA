import L from "leaflet";

import type { Enums } from "@/types/database";

import { SPOT_STATUSES, spotGlyphSvg } from "./spot-status";

/** Marcadores de foco: 28 px visibles dentro de un area tactil de 44 px. */
export const SPOT_ICONS = Object.fromEntries(
  SPOT_STATUSES.map((status) => [
    status,
    L.divIcon({
      className: "suma-spot-icon",
      html: `<span style="display:grid;place-items:center;width:44px;height:44px;filter:drop-shadow(0 2px 4px rgba(27,59,95,.35))">${spotGlyphSvg(status, 28)}</span>`,
      iconSize: [44, 44],
      iconAnchor: [22, 22],
      popupAnchor: [0, -14],
    }),
  ]),
) as Record<Enums<"spot_status">, L.DivIcon>;
