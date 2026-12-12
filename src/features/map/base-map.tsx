import L, { type Map as LeafletMap } from "leaflet";
import type { ReactNode, Ref } from "react";
import { useEffect } from "react";
import { LayersControl, MapContainer, TileLayer, useMap } from "react-leaflet";

import { cn } from "@/lib/utils";

import { MAP_HEIGHT } from "./map-layout";

const CARTAGENA_CENTER: [number, number] = [10.391, -75.4794];

/** Escala grafica del mapa (0 · 2 · 4 km), como en el diseno de referencia. */
function ScaleControl() {
  const map = useMap();
  useEffect(() => {
    const control = L.control.scale({ position: "bottomleft", imperial: false });
    control.addTo(map);
    return () => {
      control.remove();
    };
  }, [map]);
  return null;
}

export function BaseMap({
  center = CARTAGENA_CENTER,
  children,
  mapRef,
  className,
}: {
  center?: [number, number];
  children: ReactNode;
  mapRef?: Ref<LeafletMap>;
  className?: string;
}) {
  return (
    <MapContainer
      ref={mapRef}
      center={center}
      zoom={12}
      worldCopyJump
      className={cn(`${MAP_HEIGHT} z-0 w-full rounded-lg border`, className)}
    >
      <LayersControl position="topright">
        <LayersControl.BaseLayer checked name="Satélite">
          <TileLayer
            url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
            attribution="Imágenes &copy; Esri, Maxar, Earthstar Geographics y la comunidad GIS"
            maxZoom={19}
          />
        </LayersControl.BaseLayer>
        <LayersControl.BaseLayer name="Mapa">
          <TileLayer
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution={'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}
            maxZoom={19}
          />
        </LayersControl.BaseLayer>
      </LayersControl>
      <ScaleControl />
      {children}
    </MapContainer>
  );
}
