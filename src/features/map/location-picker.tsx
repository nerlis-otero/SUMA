"use client";

import "leaflet/dist/leaflet.css";
import type { Map as LeafletMap } from "leaflet";
import { useRef, useState } from "react";
import { CircleMarker, useMapEvents } from "react-leaflet";

import { Button } from "@/components/ui/button";

import { BaseMap } from "./base-map";

type Coordinates = [number, number];

function LocationControl({
  position,
  onSelect,
}: {
  position: Coordinates | null;
  onSelect: (position: Coordinates) => void;
}) {
  const map = useMapEvents({
    click({ latlng }) {
      const { lat, lng } = map.wrapLatLng(latlng);
      onSelect([lat, lng]);
    },
  });

  return position ? (
    <CircleMarker center={position} radius={8} pathOptions={{ fillOpacity: 1 }} />
  ) : null;
}

export function LocationPicker({
  defaultCenter,
  onChange,
}: {
  defaultCenter?: Coordinates;
  onChange?: (position: Coordinates) => void;
}) {
  const [position, setPosition] = useState<Coordinates | null>(null);
  const [error, setError] = useState("");
  const [locating, setLocating] = useState(false);
  const mapRef = useRef<LeafletMap>(null);
  const requestId = useRef(0);

  function selectPosition(coordinates: Coordinates) {
    requestId.current += 1;
    setPosition(coordinates);
    setError("");
    setLocating(false);
    onChange?.(coordinates);
  }

  function locateUser() {
    if (!navigator.geolocation) {
      setError("La ubicación no está disponible en este navegador.");
      return;
    }

    const activeRequest = ++requestId.current;
    setLocating(true);
    setError("");

    navigator.geolocation.getCurrentPosition(
      ({ coords: { latitude, longitude } }) => {
        if (requestId.current !== activeRequest) return;

        const coordinates: Coordinates = [latitude, longitude];
        selectPosition(coordinates);
        mapRef.current?.panTo(coordinates);
      },
      ({ code }) => {
        if (requestId.current !== activeRequest) return;

        setLocating(false);
        setError(
          code === 1
            ? "El navegador no tiene permiso para usar tu ubicación. Selecciona un punto en el mapa."
            : "No pudimos obtener tu ubicación. Selecciona un punto en el mapa o vuelve a intentarlo.",
        );
      },
      { timeout: 10000 },
    );
  }

  return (
    <div className="space-y-3">
      {/* En campo lo mas rapido es el GPS: va primero. Tocar el mapa sirve para
          corregir el punto o cuando el permiso de ubicacion esta negado. */}
      <div className="flex flex-wrap items-center gap-3">
        <Button type="button" variant="outline" className="rounded-full" disabled={locating} onClick={locateUser}>
          {locating ? "Buscando ubicación…" : "Usar mi ubicación"}
        </Button>
        <p role="status" className="text-sm text-muted-foreground">
          {position
            ? `Ubicación marcada (${position[0].toFixed(4)}, ${position[1].toFixed(4)}). Toca el mapa para corregirla.`
            : "O toca el mapa en el punto del foco."}
        </p>
      </div>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <BaseMap center={defaultCenter} mapRef={mapRef}>
        <LocationControl position={position} onSelect={selectPosition} />
      </BaseMap>
      <input type="hidden" name="lat" value={position?.[0] ?? ""} />
      <input type="hidden" name="lng" value={position?.[1] ?? ""} />
    </div>
  );
}
