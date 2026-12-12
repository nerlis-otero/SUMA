import type { Enums } from "@/types/database";

import { spotGlyphSvg } from "./spot-status";

/** Simbolo del estado del foco, igual al del marcador del mapa. */
export function SpotGlyph({ status, size = 18 }: { status: Enums<"spot_status">; size?: number }) {
  return (
    <span
      aria-hidden="true"
      className="inline-grid shrink-0 place-items-center"
      dangerouslySetInnerHTML={{ __html: spotGlyphSvg(status, size) }}
    />
  );
}
