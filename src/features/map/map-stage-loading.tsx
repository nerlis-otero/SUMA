/** Mientras carga Leaflet: el mismo fondo del mapa inmersivo. */
export function MapStageLoading() {
  return (
    <div
      role="status"
      className="fixed inset-0 z-0 grid place-items-center bg-[#0B2A44] text-sm font-medium text-white/75"
    >
      Cargando mapa…
    </div>
  );
}
