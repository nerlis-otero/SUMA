/**
 * Pantallas de mapa inmersivo: el satelite ocupa toda la ventana y el shell
 * (barra lateral, cabecera) flota encima en vidrio oscuro.
 */
export function isMapRoute(pathname: string): boolean {
  return pathname.split("/").filter(Boolean).at(-1) === "mapa";
}
