"use client";

import L from "leaflet";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { CircleMarker, Popup } from "react-leaflet";

import type { Enums } from "@/types/database";

import { BaseMap } from "./base-map";
import { MapSpotsCounter } from "./map-counter";
import { MapTitleCard } from "./map-overlay";

type LatLng = [number, number];

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function ControlButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="grid size-11 place-items-center text-[#0B2A44] transition-colors hover:bg-[#E3F1FC] focus-visible:bg-[#E3F1FC] focus-visible:outline-none"
    >
      {children}
    </button>
  );
}

const iconStroke = {
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
};

/** Acercar, alejar y centrar en mi ubicacion (columna blanca, como el diseno). */
function MapControls({ map, onLocate }: { map: L.Map | null; onLocate: () => void }) {
  return (
    <div className="pointer-events-auto flex flex-col divide-y divide-border overflow-hidden rounded-xl bg-white shadow-[0_8px_24px_rgba(11,42,68,0.3)]">
      <ControlButton label="Acercar" onClick={() => map?.zoomIn()}>
        <svg viewBox="0 0 20 20" fill="none" className="size-5" aria-hidden="true">
          <path d="M10 4.5V15.5M4.5 10H15.5" {...iconStroke} />
        </svg>
      </ControlButton>
      <ControlButton label="Alejar" onClick={() => map?.zoomOut()}>
        <svg viewBox="0 0 20 20" fill="none" className="size-5" aria-hidden="true">
          <path d="M4.5 10H15.5" {...iconStroke} />
        </svg>
      </ControlButton>
      <ControlButton label="Centrar en mi ubicación" onClick={onLocate}>
        <svg viewBox="0 0 20 20" fill="none" className="size-5" aria-hidden="true">
          <circle cx="10" cy="10" r="4.5" {...iconStroke} strokeWidth={1.8} />
          <circle cx="10" cy="10" r="1.4" fill="currentColor" />
          <path d="M10 2.5V5M10 15V17.5M2.5 10H5M15 10H17.5" {...iconStroke} strokeWidth={1.8} />
        </svg>
      </ControlButton>
    </div>
  );
}

/**
 * Mapa inmersivo de pantalla completa con su chrome: titulo, panel opcional,
 * controles, capas (arriba a la derecha), escala y conteo de focos.
 * Las variables --stage-* reservan el espacio de la cabecera, la barra
 * lateral y la barra inferior movil del shell (ver ShellFrame).
 */
export function MapStage({
  title,
  subtitle,
  action,
  panel,
  spots,
  onLocate,
  fitPoints,
  children,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  /** Tarjeta extra bajo el titulo (p. ej. la ruta del reciclador). */
  panel?: ReactNode;
  spots: readonly { status: Enums<"spot_status"> }[];
  /** Reemplaza el "centrar en mi ubicacion" por defecto. */
  onLocate?: () => void;
  /** Puntos que deben quedar a la vista, fuera de las tarjetas y del shell. */
  fitPoints?: readonly LatLng[];
  children: ReactNode;
}) {
  const [map, setMap] = useState<L.Map | null>(null);
  const [me, setMe] = useState<LatLng | null>(null);
  const [locError, setLocError] = useState<string | null>(null);

  const safeRef = useRef<HTMLDivElement>(null);
  const columnRef = useRef<HTMLDivElement>(null);
  const fitKey = fitPoints?.map(([lat, lng]) => `${lat},${lng}`).join(";") ?? "";

  // El mapa ocupa toda la ventana: el encuadre descuenta la barra lateral,
  // la cabecera y las tarjetas de la izquierda para no esconder puntos.
  useEffect(() => {
    const safe = safeRef.current?.getBoundingClientRect();
    const column = columnRef.current?.getBoundingClientRect();
    if (!map || !safe || !column || !fitKey) return;
    const points = fitKey.split(";").map((pair) => pair.split(",").map(Number) as LatLng);
    const size = map.getSize();
    // En movil las tarjetas solo tapan la parte de arriba: basta con dejar
    // libre la columna de controles.
    const left = size.x < 768 ? 64 : Math.min(column.right + 16, size.x * 0.45);
    const top = safe.top + 16;
    const bottom = size.y - safe.bottom + 72;
    try {
      if (points.length === 1) {
        map.setView(points[0], 15, { animate: false });
      } else {
        map.fitBounds(L.latLngBounds(points), {
          paddingTopLeft: [left, top],
          paddingBottomRight: [24, bottom],
          maxZoom: 15,
          animate: false,
        });
      }
    } catch {
      // El mapa aun se esta montando.
    }
  }, [map, fitKey]);

  function locateMe() {
    setLocError(null);
    if (!("geolocation" in navigator)) {
      setLocError("Este dispositivo no tiene geolocalización disponible.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const point: LatLng = [pos.coords.latitude, pos.coords.longitude];
        setMe(point);
        if (prefersReducedMotion()) map?.setView(point, 15);
        else map?.flyTo(point, 15, { duration: 0.8 });
      },
      () => setLocError("No se pudo obtener tu ubicación. Revisa el permiso del navegador."),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  return (
    <div className="suma-map-full suma-map-stage fixed inset-0 z-0 bg-[#0B2A44] [--stage-bottom:calc(3.75rem+env(safe-area-inset-bottom))] [--stage-left:0px] [--stage-top-right:4.125rem] [--stage-top:4.125rem] md:[--stage-bottom:0px] md:[--stage-left:15rem] md:[--stage-top-right:5.25rem] md:[--stage-top:5.25rem] xl:[--stage-top:0px]">
      <BaseMap mapRef={setMap} zoomControl={false} fill>
        {children}
        {me ? (
          <CircleMarker
            center={me}
            radius={9}
            pathOptions={{ color: "#fff", weight: 3, fillColor: "#257BC0", fillOpacity: 1 }}
          >
            <Popup>Tú estás aquí</Popup>
          </CircleMarker>
        ) : null}
      </BaseMap>

      <div ref={safeRef} className="pointer-events-none absolute top-[var(--stage-top)] right-0 bottom-[var(--stage-bottom)] left-[var(--stage-left)] z-[500]">
        <div ref={columnRef} className="flex max-h-[calc(100%-4.75rem)] w-[calc(100%-4.5rem)] max-w-xl flex-col items-start gap-3 overflow-y-auto p-3 [scrollbar-width:none] sm:p-4 md:p-5">
          <MapTitleCard title={title} subtitle={subtitle} action={action} />
          {panel}
          <MapControls map={map} onLocate={onLocate ?? locateMe} />
          {locError ? (
            <p role="alert" className="pointer-events-auto max-w-xs rounded-xl bg-[#0B2A44]/80 px-3 py-2 text-sm font-medium text-red-200 backdrop-blur-md">
              {locError}
            </p>
          ) : null}
        </div>
        <div className="absolute right-3 bottom-7 sm:right-4 md:right-5 md:bottom-8">
          <MapSpotsCounter spots={spots} />
        </div>
      </div>
    </div>
  );
}
