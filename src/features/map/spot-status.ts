import type { Enums } from "@/types/database";

export const SPOT_STATUSES = ["reportado", "asignado", "recogido"] as const;

/**
 * El estado del foco se distingue por color **y** por forma, para que se lea
 * tambien con daltonismo rojo-verde: reportado (circulo con "!"), asignado
 * (cuadrado con reloj) y recogido (circulo con check). Tonos oscuros para que
 * el simbolo blanco contraste.
 */
export const SPOT_STATUS_COLORS: Record<Enums<"spot_status">, string> = {
  reportado: "#C62828",
  asignado: "#B45309",
  recogido: "#15803D",
};

const GLYPH_PATHS: Record<Enums<"spot_status">, string> = {
  reportado: '<path d="M12 6.5v7"/><path d="M12 17.2v.3"/>',
  asignado: '<circle cx="12" cy="12" r="5.5"/><path d="M12 9.2V12l2 1.4"/>',
  recogido: '<path d="M7.5 12.4l3 3 6-6.4"/>',
};

/** SVG del simbolo de estado (marcador del mapa y leyenda). */
export function spotGlyphSvg(status: Enums<"spot_status">, size: number): string {
  const radius = status === "asignado" ? 6 : size / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true"><rect x="1" y="1" width="22" height="22" rx="${(radius / size) * 24}" fill="${SPOT_STATUS_COLORS[status]}" stroke="#fff" stroke-width="2"/><g fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${GLYPH_PATHS[status]}</g></svg>`;
}
