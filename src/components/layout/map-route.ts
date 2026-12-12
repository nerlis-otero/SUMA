/**
 * Pantallas de mapa inmersivo: el satelite ocupa toda la ventana detras del
 * shell. Tras el login nunca se aterriza en una de ellas.
 */
export function isMapRoute(pathname: string): boolean {
  return pathname.split("/").filter(Boolean).at(-1) === "mapa";
}
