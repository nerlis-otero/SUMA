// Mapa de focos de residuos, conteo por estado y ruta de recogidas asignadas del reciclador.
import { CompanyPageHeader } from "@/components/layout/CompanyPageHeader";
import { RecyclerRouteMapLazy, SpotsMapLazy } from "@/features/map";
import { SpotCounts, toMapSpots } from "@/features/map/map-spots";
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
    <main className="space-y-6">
      <CompanyPageHeader
        title="Mapa de focos de residuos"
        subtitle="Ubica focos reportados en playas, canales y zonas turísticas de Cartagena."
      />

      <section
        aria-labelledby="mi-ruta-heading"
        className="space-y-4 rounded-3xl bg-white p-5 shadow-[0_10px_30px_rgba(27,59,95,0.07)] ring-1 ring-border"
      >
        <div>
          <h2 id="mi-ruta-heading" className="text-lg font-bold text-foreground">
            Mi ruta de hoy
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Tus recogidas asignadas, ordenadas desde tu ubicación actual.
          </p>
        </div>
        <RecyclerRouteMapLazy assigned={assigned} />
      </section>

      <div className="space-y-4 rounded-3xl bg-white p-5 shadow-[0_10px_30px_rgba(27,59,95,0.07)] ring-1 ring-border">
        <SpotCounts spots={spots} />
        <SpotsMapLazy spots={toMapSpots(spots)} />
      </div>
    </main>
  );
}
