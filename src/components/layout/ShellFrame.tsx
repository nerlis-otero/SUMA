"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

import { isMapRoute } from "./map-route";

/**
 * Contenedor raiz del panel. En las pantallas de mapa marca data-immersive
 * para que el shell (servidor) oculte sus ondas decorativas con variantes
 * group-data-[immersive]/shell:*; la barra lateral conserva sus colores.
 */
export function ShellFrame({ children }: { children: ReactNode }) {
  const immersive = isMapRoute(usePathname());

  return (
    <div
      data-immersive={immersive ? "" : undefined}
      className={cn(
        "group/shell relative flex min-h-screen text-foreground",
        immersive
          ? "bg-[#0B2A44]"
          : "bg-gradient-to-b from-[#EAF4FD] via-[#F4FAFF] to-[#E2F0FB]",
      )}
    >
      {children}
    </div>
  );
}
