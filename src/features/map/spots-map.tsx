"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { Marker, Popup } from "react-leaflet";

import { SPOT_STATUS_LABELS } from "@/lib/format";
import type { Enums } from "@/types/database";

import { BaseMap } from "./base-map";
import { SpotGlyph } from "./spot-glyph";
import { SPOT_STATUSES, spotGlyphSvg } from "./spot-status";

type MapSpot = {
  id: string;
  title: string;
  lat: number;
  lng: number;
  status: Enums<"spot_status">;
  subtitle?: string;
};

// 28 px visibles dentro de un area tactil de 44 px.
const ICONS = Object.fromEntries(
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

export function SpotsMap({
  spots,
  fullHeight = false,
}: {
  spots: MapSpot[];
  fullHeight?: boolean;
}) {
  return (
    <div className={fullHeight ? "relative h-full" : "space-y-3"}>
      <BaseMap className={fullHeight ? "h-full rounded-none border-0" : undefined}>
        {spots.map(({ id, title, lat, lng, status, subtitle }) => (
          <Marker
            key={id}
            position={[lat, lng]}
            icon={ICONS[status]}
            title={`${title}: ${SPOT_STATUS_LABELS[status]}`}
            keyboard
          >
            <Popup>
              <strong>{title}</strong>
              <div>{SPOT_STATUS_LABELS[status]}</div>
              {subtitle && <div>{subtitle}</div>}
            </Popup>
          </Marker>
        ))}
      </BaseMap>
      {fullHeight ? null : (
      <ul aria-label="Leyenda del mapa" className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
        {SPOT_STATUSES.map((status) => (
          <li key={status} className="flex items-center gap-2">
            <SpotGlyph status={status} />
            {SPOT_STATUS_LABELS[status]}
          </li>
        ))}
      </ul>
      )}
    </div>
  );
}
