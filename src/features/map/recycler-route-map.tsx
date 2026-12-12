"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import Link from "next/link";
import { useEffect, useId, useMemo, useState, type ComponentType } from "react";
import { CircleMarker, Marker, Popup, Polyline } from "react-leaflet";

import { Button, buttonVariants } from "@/components/ui/button";
import { SPOT_STATUS_LABELS } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Enums } from "@/types/database";

import { MAP_GLASS } from "./map-overlay";
import { MapStage } from "./map-stage";
import { SPOT_ICONS } from "./spot-icons";

export type AssignedStop = {
  id: string;
  title: string;
  lat: number;
  lng: number;
  subtitle?: string;
};

export type RouteMapSpot = {
  id: string;
  title: string;
  lat: number;
  lng: number;
  status: Enums<"spot_status">;
  subtitle?: string;
};

type LatLng = [number, number];
type Profile = "foot" | "driving";

function haversineMeters(a: LatLng, b: LatLng): number {
  const R = 6371000;
  const dLat = ((b[0] - a[0]) * Math.PI) / 180;
  const dLng = ((b[1] - a[1]) * Math.PI) / 180;
  const la1 = (a[0] * Math.PI) / 180;
  const la2 = (b[0] * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(la1) * Math.cos(la2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Orden voraz: siguiente parada = la mas cercana a la actual. */
function orderByNearestNeighbor(origin: LatLng, stops: AssignedStop[]): AssignedStop[] {
  const remaining = [...stops];
  const ordered: AssignedStop[] = [];
  let current: LatLng = origin;
  while (remaining.length > 0) {
    let best = 0;
    let bestDist = Infinity;
    remaining.forEach((stop, i) => {
      const d = haversineMeters(current, [stop.lat, stop.lng]);
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    });
    const [next] = remaining.splice(best, 1);
    ordered.push(next);
    current = [next.lat, next.lng];
  }
  return ordered;
}

function stopIcon(index: number): L.DivIcon {
  return L.divIcon({
    className: "suma-stop-icon",
    html: `<span style="display:grid;place-items:center;width:30px;height:30px;border-radius:9999px;background:#1E6CB8;color:#fff;font:700 13px system-ui;border:2px solid #fff;box-shadow:0 2px 8px rgba(27,59,95,.35)">${index + 1}</span>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
  });
}

const PROFILE_SERVERS: Record<Profile, string> = {
  foot: "https://routing.openstreetmap.de/routed-foot/route/v1/driving",
  driving: "https://router.project-osrm.org/route/v1/driving",
};

function PinIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="size-6 shrink-0" aria-hidden="true">
      <path
        fillRule="evenodd"
        d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z"
      />
    </svg>
  );
}

function NavIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="size-4 shrink-0" aria-hidden="true">
      <path d="M4.5 19.5 19.5 12 4.5 4.5l2.6 7.5-2.6 7.5Z" />
    </svg>
  );
}

function FootIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="size-4 shrink-0" aria-hidden="true">
      <circle cx="13.5" cy="4.2" r="1.9" fill="currentColor" stroke="none" />
      <path d="M12.5 8 10 12.5l2.2 2.8.6 4.7M10 12.5 6.8 14.8 5.5 18M12.5 8 15 10l2.4.8M11 9.2 7.8 11" />
    </svg>
  );
}

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      className={cn("size-5 transition-transform motion-reduce:transition-none", open && "rotate-180")}
      aria-hidden="true"
    >
      <path d="M5.5 8L10 12.5L14.5 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CarIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="size-4 shrink-0" aria-hidden="true">
      <path d="M4 15.5 5.6 9.8A2 2 0 0 1 7.5 8.3h9a2 2 0 0 1 1.9 1.5L20 15.5" />
      <path d="M3.5 15.5h17v3.2h-2.4M3.5 18.7h2.4M6 18.7h12" />
      <circle cx="7.2" cy="18.7" r="1.6" fill="currentColor" stroke="none" />
      <circle cx="16.8" cy="18.7" r="1.6" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function RecyclerRouteMap({
  assigned,
  allSpots,
  title,
  subtitle,
}: {
  assigned: AssignedStop[];
  allSpots?: RouteMapSpot[];
  title: string;
  subtitle?: string;
}) {
  const [origin, setOrigin] = useState<LatLng | null>(null);
  const [locError, setLocError] = useState<string | null>(null);
  const [profile, setProfile] = useState<Profile>("foot");
  const [road, setRoad] = useState<{
    key: string;
    coords: LatLng[];
    meters: number;
    seconds: number;
  } | null>(null);
  // En movil el panel arranca plegado para dejar ver el mapa.
  const [panelOpen, setPanelOpen] = useState(
    () => window.matchMedia("(min-width: 768px)").matches,
  );
  const panelBodyId = useId();

  const requestKey =
    origin && assigned.length > 0
      ? `${profile}|${origin[0]},${origin[1]}|${assigned.map((s) => s.id).join(",")}`
      : null;
  const activeRoad = road && requestKey && road.key === requestKey ? road : null;
  const roadCoords = activeRoad?.coords ?? null;
  const routeInfo = activeRoad
    ? { meters: activeRoad.meters, seconds: activeRoad.seconds }
    : null;

  const ordered = useMemo(
    () => (origin ? orderByNearestNeighbor(origin, assigned) : assigned),
    [origin, assigned],
  );

  const icons = useMemo(() => ordered.map((_, i) => stopIcon(i)), [ordered]);
  const assignedIds = useMemo(() => new Set(assigned.map((s) => s.id)), [assigned]);
  const otherSpots = useMemo(
    () => (allSpots ?? []).filter((s) => !assignedIds.has(s.id)),
    [allSpots, assignedIds],
  );

  // Ruta real por vias (OSRM). Si falla, se usa la polilinea punteada directa.
  useEffect(() => {
    if (!origin || assigned.length === 0 || !requestKey) return;
    const stopsOrdered = orderByNearestNeighbor(origin, assigned);
    const coords = [origin, ...stopsOrdered.map((s): LatLng => [s.lat, s.lng])];
    const path = coords.map(([lat, lng]) => `${lng},${lat}`).join(";");
    const controller = new AbortController();
    fetch(`${PROFILE_SERVERS[profile]}/${path}?overview=full&geometries=geojson`, {
      signal: controller.signal,
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: unknown) => {
        const routes = (data as { routes?: Array<{ geometry?: { coordinates?: [number, number][] }; distance?: number; duration?: number }> } | null)
          ?.routes;
        const first = routes?.[0];
        if (first?.geometry?.coordinates?.length) {
          setRoad({
            key: requestKey,
            coords: first.geometry.coordinates.map(([lng, lat]) => [lat, lng] as LatLng),
            meters: first.distance ?? 0,
            seconds: first.duration ?? 0,
          });
        }
      })
      .catch(() => {
        // Sin conexion o sin ruta peatonal: queda el fallback punteado.
      });
    return () => controller.abort();
  }, [origin, assigned, profile, requestKey]);


  function locate() {
    setLocError(null);
    if (!("geolocation" in navigator)) {
      setLocError("Este dispositivo no tiene geolocalización disponible.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => setOrigin([pos.coords.latitude, pos.coords.longitude]),
      () => setLocError("No se pudo obtener tu ubicación. Revisa el permiso del navegador."),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  const spots = allSpots ?? [];
  const otherMarkers = otherSpots.map((spot) => (
    <Marker
      key={spot.id}
      position={[spot.lat, spot.lng]}
      icon={SPOT_ICONS[spot.status]}
      title={`${spot.title}: ${SPOT_STATUS_LABELS[spot.status]}`}
      keyboard
    >
      <Popup>
        <strong>{spot.title}</strong>
        <div>{SPOT_STATUS_LABELS[spot.status]}</div>
        {spot.subtitle ? <div>{spot.subtitle}</div> : null}
      </Popup>
    </Marker>
  ));

  const panelHeader = (
    <div className="flex items-center gap-2">
      <PinIcon />
      <h2 className="flex-1 text-base font-extrabold sm:text-lg">Mi ruta de hoy</h2>
    </div>
  );

  if (assigned.length === 0) {
    return (
      <MapStage
        title={title}
        subtitle={subtitle}
        spots={spots}
        fitPoints={spots.map(({ lat, lng }): LatLng => [lat, lng])}
        panel={
          <section className={cn(MAP_GLASS, "pointer-events-auto w-full max-w-sm p-4")}>
            {panelHeader}
            <p className="mt-1.5 text-sm text-white/80">
              Tu organización aún no te asignó recogidas. Cuando te asignen una ruta con foco,
              aquí verás el orden de paradas y la ruta desde tu ubicación.
            </p>
            <Link
              href="/reciclador/rutas"
              className={cn(buttonVariants({ variant: "brand" }), "mt-3 rounded-full")}
            >
              Ver mis rutas
            </Link>
          </section>
        }
      >
        {otherMarkers}
      </MapStage>
    );
  }

  const straightCoords: LatLng[] = [
    ...(origin ? [origin] : []),
    ...ordered.map((s): LatLng => [s.lat, s.lng]),
  ];
  const lineCoords = roadCoords ?? straightCoords;
  const km = routeInfo ? routeInfo.meters / 1000 : null;
  const minutes = routeInfo ? Math.round(routeInfo.seconds / 60) : null;

  const profileBtn = (value: Profile, label: string, Icon: ComponentType) => (
    <button
      type="button"
      aria-pressed={profile === value}
      onClick={() => setProfile(value)}
      className={cn(
        "inline-flex min-h-11 items-center gap-1.5 rounded-full px-3.5 text-sm font-semibold transition-colors",
        profile === value
          ? "bg-white text-[#0B2A44]"
          : "text-white ring-1 ring-white/35 hover:bg-white/10",
      )}
    >
      <Icon />
      {label}
    </button>
  );

  const routePanel = (
    <section className={cn(MAP_GLASS, "pointer-events-auto w-full max-w-md p-4")}>
      <h2 className="text-base font-extrabold sm:text-lg">
        <button
          type="button"
          onClick={() => setPanelOpen((v) => !v)}
          aria-expanded={panelOpen}
          aria-controls={panelBodyId}
          className="flex w-full items-center gap-2 rounded-lg text-left focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
        >
          <PinIcon />
          <span className="flex-1">Mi ruta de hoy</span>
          <ChevronIcon open={panelOpen} />
        </button>
      </h2>

      <div id={panelBodyId} hidden={!panelOpen}>
        <p className="mt-1.5 flex items-center gap-2 text-sm text-white/80">
          <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-[#4ADE80]" />
          Tus recogidas asignadas, ordénalas desde tu posición actual.
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Button type="button" variant="brand" onClick={locate} className="rounded-full">
            <NavIcon />
            {origin ? "Actualizar mi ubicación" : "Usar mi ubicación"}
          </Button>
          <div className="flex gap-1.5" role="group" aria-label="Perfil de ruta">
            {profileBtn("foot", "A pie", FootIcon)}
            {profileBtn("driving", "En vehículo", CarIcon)}
          </div>
        </div>

        <div className="mt-3 space-y-1.5 border-t border-white/15 pt-3" aria-live="polite">
          {locError ? (
            <p role="alert" className="text-sm font-medium text-red-300">
              {locError}
            </p>
          ) : null}
          {origin && routeInfo && km !== null && minutes !== null ? (
            <p className="flex items-start gap-2 text-sm text-white/90">
              <span aria-hidden="true" className="mt-1.5 size-2 shrink-0 rounded-full bg-[#4ADE80]" />
              <span>
                Ruta por {profile === "foot" ? "vías peatonales" : "calles"}:{" "}
                {km.toLocaleString("es-CO", { maximumFractionDigits: 1 })} km · ~{minutes} min
                de recorrido continuo (sin paradas).
              </span>
            </p>
          ) : origin ? (
            <p className="flex items-start gap-2 text-sm text-white/80">
              <span aria-hidden="true" className="mt-1.5 size-2 shrink-0 rounded-full bg-[#FBBF24]" />
              <span>
                Sin ruta por vías disponible hasta aquí: la línea punteada es la distancia
                directa entre paradas.
              </span>
            </p>
          ) : (
            <p className="flex items-start gap-2 text-sm text-white/80">
              <span aria-hidden="true" className="mt-1.5 size-2 shrink-0 rounded-full bg-[#4ADE80]" />
              <span>Activa tu ubicación para obtener las paradas desde donde estás.</span>
            </p>
          )}
        </div>

        <ol className="mt-3 space-y-1.5" aria-label="Orden de paradas de tu ruta">
          {ordered.map((stop, i) => (
            <li
              key={stop.id}
              className="flex items-center gap-3 rounded-xl bg-white/10 px-3 py-2 ring-1 ring-white/10"
            >
              <span
                aria-hidden="true"
                className="grid size-7 shrink-0 place-items-center rounded-full bg-[#1E6CB8] text-xs font-bold text-white ring-2 ring-white"
              >
                {i + 1}
              </span>
              <div className="min-w-0 flex-1">
                <p className="line-clamp-2 text-sm leading-snug font-semibold break-words">{stop.title}</p>
                <p className="truncate text-xs text-white/70">
                  {stop.subtitle ?? `${stop.lat.toFixed(4)}, ${stop.lng.toFixed(4)}`}
                </p>
              </div>
              <a
                href={
                  origin
                    ? `https://www.google.com/maps/dir/?api=1&origin=${origin[0]},${origin[1]}&destination=${stop.lat},${stop.lng}`
                    : `https://www.google.com/maps?q=${stop.lat},${stop.lng}`
                }
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 shrink-0 items-center px-1 text-sm font-semibold text-white underline underline-offset-4 touch-manipulation"
              >
                Cómo llegar
              </a>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );

  return (
    <MapStage
      title={title}
      subtitle={subtitle}
      spots={spots}
      panel={routePanel}
      onLocate={locate}
      fitPoints={straightCoords}
    >
      <Polyline
        positions={lineCoords}
        pathOptions={
          roadCoords
            ? { color: "#2F7FE0", weight: 4, opacity: 0.95 }
            : { color: "#2F7FE0", weight: 3, dashArray: "7 9", opacity: 0.9 }
        }
      />
      {otherMarkers}
      {ordered.map((stop, i) => (
        <Marker key={stop.id} position={[stop.lat, stop.lng]} icon={icons[i]}>
          <Popup>
            <strong>
              {i + 1}. {stop.title}
            </strong>
            {stop.subtitle ? <div>{stop.subtitle}</div> : null}
            <div>Recogida asignada</div>
          </Popup>
        </Marker>
      ))}
      {origin ? (
        <CircleMarker
          center={origin}
          radius={9}
          pathOptions={{ color: "#fff", weight: 3, fillColor: "#257BC0", fillOpacity: 1 }}
        >
          <Popup>Tú estás aquí</Popup>
        </CircleMarker>
      ) : null}
    </MapStage>
  );
}
