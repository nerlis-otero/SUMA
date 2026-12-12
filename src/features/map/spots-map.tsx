"use client";

import "leaflet/dist/leaflet.css";
import type { ReactNode } from "react";
import { Marker, Popup } from "react-leaflet";

import { SPOT_STATUS_LABELS } from "@/lib/format";
import type { Enums } from "@/types/database";

import { MapStage } from "./map-stage";
import { SPOT_ICONS } from "./spot-icons";

type MapSpot = {
  id: string;
  title: string;
  lat: number;
  lng: number;
  status: Enums<"spot_status">;
  subtitle?: string;
};

/** Mapa inmersivo de focos: pantalla completa con titulo y conteo. */
export function SpotsMap({
  spots,
  title,
  subtitle,
  action,
}: {
  spots: MapSpot[];
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <MapStage
      title={title}
      subtitle={subtitle}
      action={action}
      spots={spots}
      fitPoints={spots.map(({ lat, lng }): [number, number] => [lat, lng])}
    >
      {spots.map(({ id, title: spotTitle, lat, lng, status, subtitle: detail }) => (
        <Marker
          key={id}
          position={[lat, lng]}
          icon={SPOT_ICONS[status]}
          title={`${spotTitle}: ${SPOT_STATUS_LABELS[status]}`}
          keyboard
        >
          <Popup>
            <strong>{spotTitle}</strong>
            <div>{SPOT_STATUS_LABELS[status]}</div>
            {detail && <div>{detail}</div>}
          </Popup>
        </Marker>
      ))}
    </MapStage>
  );
}
