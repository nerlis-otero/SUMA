import type { Map as LeafletMap } from "leaflet";
import type { ReactNode, Ref } from "react";
import { LayersControl, MapContainer, TileLayer } from "react-leaflet";

import { MAP_HEIGHT } from "./map-layout";

const CARTAGENA_CENTER: [number, number] = [10.391, -75.4794];

export function BaseMap({
  center = CARTAGENA_CENTER,
  children,
  mapRef,
}: {
  center?: [number, number];
  children: ReactNode;
  mapRef?: Ref<LeafletMap>;
}) {
  return (
    <MapContainer
      ref={mapRef}
      center={center}
      zoom={12}
      worldCopyJump
      className={`${MAP_HEIGHT} z-0 w-full rounded-lg border`}
    >
      <LayersControl>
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
      {children}
    </MapContainer>
  );
}
