"use client";

import "leaflet/dist/leaflet.css";
import { CircleMarker, Popup } from "react-leaflet";

import { SPOT_STATUS_LABELS } from "@/lib/format";
import type { Enums } from "@/types/database";

import { BaseMap } from "./base-map";
import { SPOT_STATUSES, SPOT_STATUS_COLORS } from "./spot-status";

type MapSpot = {
  id: string;
  title: string;
  lat: number;
  lng: number;
  status: Enums<"spot_status">;
  subtitle?: string;
};

export function SpotsMap({ spots }: { spots: MapSpot[] }) {
  return (
    <div className="space-y-3">
      <BaseMap>
        {spots.map(({ id, title, lat, lng, status, subtitle }) => (
          <CircleMarker
            key={id}
            center={[lat, lng]}
            radius={8}
            pathOptions={{
              color: "#fff",
              weight: 2,
              fillColor: SPOT_STATUS_COLORS[status],
              fillOpacity: 1,
            }}
          >
            <Popup>
              <strong>{title}</strong>
              <div>{SPOT_STATUS_LABELS[status]}</div>
              {subtitle && <div>{subtitle}</div>}
            </Popup>
          </CircleMarker>
        ))}
      </BaseMap>
      <ul aria-label="Leyenda del mapa" className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
        {SPOT_STATUSES.map((status) => (
          <li key={status} className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="size-3 rounded-full"
              style={{ backgroundColor: SPOT_STATUS_COLORS[status] }}
            />
            {SPOT_STATUS_LABELS[status]}
          </li>
        ))}
      </ul>
    </div>
  );
}
