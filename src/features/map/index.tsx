"use client";

import dynamic from "next/dynamic";

import { MAP_HEIGHT } from "./map-layout";
import { MapStageLoading } from "./map-stage-loading";

function MapLoading() {
  return (
    <div
      role="status"
      className={`${MAP_HEIGHT} grid place-items-center rounded-lg border bg-muted text-sm text-muted-foreground`}
    >
      Cargando mapa…
    </div>
  );
}

export const SpotsMapLazy = dynamic(() => import("./spots-map").then((mod) => mod.SpotsMap), {
  ssr: false,
  loading: MapStageLoading,
});

export const RecyclerRouteMapLazy = dynamic(
  () => import("./recycler-route-map").then((mod) => mod.RecyclerRouteMap),
  { ssr: false, loading: MapStageLoading },
);

export const LocationPickerLazy = dynamic(
  () => import("./location-picker").then((mod) => mod.LocationPicker),
  { ssr: false, loading: MapLoading },
);
