// Mapa inmersivo: ruta de recogidas asignadas + todos los focos en un solo mapa.
import { RecyclerRouteMapLazy } from "@/features/map";
import { toMapSpots } from "@/features/map/map-spots";
import { listMyRoutes } from "@/features/routes/queries";
import { listSpots } from "@/features/spots/queries";

export default async function Page() {
  const [spots, myRoutes] = await Promise.all([listSpots(), listMyRoutes()]);
  const assigned = myRoutes.flatMap((route) =>
    route.status === "asignada" && route.spot
      ? [
          {
            id: route.spot.id,
            title: route.spot.title,
            lat: route.spot.lat,
            lng: route.spot.lng,
            subtitle: `${route.offer.material.category} · ${route.offer.material.presentation}`,
          },
        ]
      : [],
  );

  return (
    <main className="relative -mx-4 -mt-5 md:-mx-8 md:-mt-6">
      <RecyclerRouteMapLazy
        assigned={assigned}
        allSpots={toMapSpots(spots)}
        title="Mapa de focos de residuos"
        subtitle="Ubica focos reportados en playas, canales y zonas turísticas de Cartagena."
      />

    </main>
  );
}
