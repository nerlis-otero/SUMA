"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect, useMemo, useRef, useState } from "react";
import { CircleMarker, Marker, Popup, Polyline } from "react-leaflet";

import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { BaseMap } from "./base-map";

export type AssignedStop = {
  id: string;
  title: string;
  lat: number;
  lng: number;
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

export function RecyclerRouteMap({ assigned }: { assigned: AssignedStop[] }) {
  const [origin, setOrigin] = useState<LatLng | null>(null);
  const [locError, setLocError] = useState<string | null>(null);
  const [profile, setProfile] = useState<Profile>("foot");
  const [road, setRoad] = useState<{
    key: string;
    coords: LatLng[];
    meters: number;
    seconds: number;
  } | null>(null);
  const mapRef = useRef<L.Map | null>(null);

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

  // Encuadra origen y paradas cuando cambia la ubicacion.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || ordered.length === 0) return;
    try {
      const points: LatLng[] = ordered.map((s) => [s.lat, s.lng]);
      if (origin) points.unshift(origin);
      if (points.length > 1) map.fitBounds(L.latLngBounds(points), { padding: [32, 32] });
    } catch {
      // El mapa aun se esta montando.
    }
  }, [origin, ordered]);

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

  if (assigned.length === 0) {
    return (
      <div className="rounded-2xl bg-secondary p-4 text-sm text-foreground">
        <p>
          Tu organización aún no te asignó recogidas. Cuando te asignen una ruta con foco,
          aquí verás el orden de paradas y la ruta desde tu ubicación.
        </p>
        <a
          href="/reciclador/rutas"
          className={cn(buttonVariants({ variant: "outline" }), "mt-3 rounded-full")}
        >
          Ver mis rutas →
        </a>
      </div>
    );
  }

  const straightCoords: LatLng[] = [
    ...(origin ? [origin] : []),
    ...ordered.map((s): LatLng => [s.lat, s.lng]),
  ];
  const lineCoords = roadCoords ?? straightCoords;
  const km = routeInfo ? routeInfo.meters / 1000 : null;
  const minutes = routeInfo ? Math.round(routeInfo.seconds / 60) : null;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" variant="brand" onClick={locate} className="rounded-full">
          {origin ? "Actualizar mi ubicación" : "Usar mi ubicación"}
        </Button>
        <div className="flex gap-1" role="group" aria-label="Perfil de ruta">
          <button
            type="button"
            aria-pressed={profile === "foot"}
            onClick={() => setProfile("foot")}
            className={cn(
              "min-h-11 rounded-full px-4 text-sm font-semibold transition-colors",
              profile === "foot"
                ? "bg-primary text-primary-foreground"
                : "bg-white text-foreground ring-1 ring-border hover:bg-secondary",
            )}
          >
            A pie
          </button>
          <button
            type="button"
            aria-pressed={profile === "driving"}
            onClick={() => setProfile("driving")}
            className={cn(
              "min-h-11 rounded-full px-4 text-sm font-semibold transition-colors",
              profile === "driving"
                ? "bg-primary text-primary-foreground"
                : "bg-white text-foreground ring-1 ring-border hover:bg-secondary",
            )}
          >
            En vehículo
          </button>
        </div>
      </div>

      {locError ? (
        <p role="alert" className="text-sm text-destructive">
          {locError}
        </p>
      ) : null}

      {origin && routeInfo && km !== null && minutes !== null ? (
        <p className="text-sm font-medium text-foreground" aria-live="polite">
          Ruta por {profile === "foot" ? "vías peatonales" : "calles"}:{" "}
          {km.toLocaleString("es-CO", { maximumFractionDigits: 1 })} km · ~{minutes} min de
          recorrido continuo (sin paradas).
        </p>
      ) : origin ? (
        <p className="text-sm text-muted-foreground">
          Sin ruta por vías disponible hasta aquí: la línea punteada es la distancia directa
          entre paradas.
        </p>
      ) : (
        <p className="text-sm text-muted-foreground">
          Activa tu ubicación para ordenar las paradas desde donde estás y ver la ruta
          completa. Tu posición no se guarda.
        </p>
      )}

      <BaseMap mapRef={mapRef}>
        <Polyline
          positions={lineCoords}
          pathOptions={
            roadCoords
              ? { color: "#1E6CB8", weight: 4, opacity: 0.9 }
              : { color: "#1E6CB8", weight: 3, dashArray: "7 9", opacity: 0.85 }
          }
        />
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
      </BaseMap>

      <ol className="space-y-2" aria-label="Orden de paradas de tu ruta">
        {ordered.map((stop, i) => (
          <li
            key={stop.id}
            className="flex items-center gap-3 rounded-2xl bg-[#F4FAFF] px-3.5 py-2.5 ring-1 ring-border"
          >
            <span
              aria-hidden="true"
              className="grid size-8 shrink-0 place-items-center rounded-full bg-primary text-sm font-bold text-primary-foreground"
            >
              {i + 1}
            </span>
            <div className="min-w-0 flex-1">
              <p className="line-clamp-2 text-sm leading-snug font-semibold break-words text-foreground">{stop.title}</p>
              <p className="truncate text-xs text-muted-foreground">
                {stop.subtitle ??
                  `${stop.lat.toFixed(4)}, ${stop.lng.toFixed(4)}`}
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
              className="inline-flex min-h-11 shrink-0 items-center px-1 text-sm font-semibold text-primary underline underline-offset-4 touch-manipulation"
            >
              Cómo llegar
            </a>
          </li>
        ))}
      </ol>
    </div>
  );
}
