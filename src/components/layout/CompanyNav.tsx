"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { SPRING_SNAPPY } from "@/components/motion/tokens";
import { isMapRoute } from "@/components/layout/map-route";
import { cn } from "@/lib/utils";

type NavItem = { href: string; label: string };

/** Etiquetas cortas para la barra inferior movil (hasta 6 items en 320 px). */
const SHORT_LABELS: Record<string, string> = {
  "Mi progreso": "Progreso",
  "Mis reportes": "Reportes",
  Recicladores: "Equipo",
};

function svg(paths: ReactNode) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className="size-5 shrink-0" aria-hidden="true">
      {paths}
    </svg>
  );
}

const stroke = {
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

/** Icono segun el ultimo segmento de la ruta (no por substring). */
function iconForHref(href: string): ReactNode {
  const segment = href.split("/").filter(Boolean).at(-1) ?? "";
  switch (segment) {
    case "ofertas":
      return svg(
        <>
          <path d="M3.5 10.2V4.8C3.5 4.1 4.1 3.5 4.8 3.5H10.2L16.5 9.8L10.8 15.5L3.5 10.2Z" {...stroke} />
          <circle cx="7" cy="7" r="1.1" fill="currentColor" />
        </>,
      );
    case "rutas":
      return svg(
        <>
          <circle cx="5.5" cy="14.5" r="2" {...stroke} />
          <circle cx="14.5" cy="5.5" r="2" {...stroke} />
          <path d="M7.5 14.5H10.5C12.2 14.5 13.5 13.2 13.5 11.5V10.5C13.5 8.8 12.2 7.5 10.5 7.5H9.5C7.8 7.5 6.5 6.2 6.5 4.5" {...stroke} />
        </>,
      );
    case "entrega":
      return svg(
        <>
          <path d="M3.5 6.5L10 3L16.5 6.5V13.5L10 17L3.5 13.5V6.5Z" {...stroke} />
          <path d="M3.5 6.5L10 10L16.5 6.5M10 10V17" {...stroke} strokeWidth={1.4} />
        </>,
      );
    case "puntos":
    case "progreso":
      return svg(
        <path d="M6 4H14V8.2C14 10.6 12.2 12.5 10 12.5C7.8 12.5 6 10.6 6 8.2V4ZM6 5.5H3.8C3.8 7.8 4.8 9 6 9M14 5.5H16.2C16.2 7.8 15.2 9 14 9M10 12.5V16M7 16H13" {...stroke} />,
      );
    case "reportar":
      return svg(
        <>
          <path d="M3.5 6.8C3.5 5.8 4.3 5 5.3 5H7.2L8.3 3.5H11.7L12.8 5H14.7C15.7 5 16.5 5.8 16.5 6.8V14.2C16.5 15.2 15.7 16 14.7 16H5.3C4.3 16 3.5 15.2 3.5 14.2V6.8Z" {...stroke} />
          <circle cx="10" cy="10.5" r="2.5" {...stroke} />
        </>,
      );
    case "mis-reportes":
    case "perfil":
      return svg(
        <>
          <rect x="4" y="3.2" width="12" height="13.6" rx="2" {...stroke} />
          <path d="M7 7.5H13M7 10.5H13M7 13.5H10.5" {...stroke} />
        </>,
      );
    case "recicladores":
      return svg(
        <>
          <circle cx="7.5" cy="7" r="2.5" {...stroke} />
          <path d="M3 15.5C3 13.1 5 11.3 7.5 11.3C10 11.3 12 13.1 12 15.5" {...stroke} />
          <circle cx="13.5" cy="7.8" r="2" {...stroke} />
          <path d="M13 11.6C15.1 11.8 16.8 13.4 16.8 15.5" {...stroke} />
        </>,
      );
    case "lotes":
      return svg(
        <>
          <path d="M10 17C10 17 15 12.6 15 8.2C15 5.3 12.8 3 10 3C7.2 3 5 5.3 5 8.2C5 12.6 10 17 10 17Z" {...stroke} />
          <circle cx="10" cy="8.2" r="1.8" {...stroke} />
        </>,
      );
    case "mapa":
      return svg(
        <>
          <path d="M3.5 5.2L7.8 3.5L12.2 5.2L16.5 3.5V14.8L12.2 16.5L7.8 14.8L3.5 16.5V5.2Z" {...stroke} />
          <path d="M7.8 3.5V14.8M12.2 5.2V16.5" {...stroke} />
        </>,
      );
    case "impacto":
      return svg(
        <>
          <path d="M4.5 15.5C4.5 9.5 8.5 4.5 15.5 4.5C15.5 11.5 10.5 15.5 4.5 15.5Z" {...stroke} />
          <path d="M4.5 15.5L11 9" {...stroke} />
        </>,
      );
    case "pago":
      return svg(<path d="M4.5 15.5V10.5M10 15.5V6.5M15.5 15.5V4.5" {...stroke} strokeWidth={2} />);
    default:
      return svg(
        <>
          <path d="M10 3L15.5 5.2V9.8C15.5 13.3 13.1 16 10 17C6.9 16 4.5 13.3 4.5 9.8V5.2L10 3Z" {...stroke} />
          <path d="M7.5 10L9.2 11.7L12.8 8.2" {...stroke} />
        </>,
      );
  }
}

export function CompanyNav({
  items,
  variant = "sidebar",
}: {
  items: NavItem[];
  variant?: "sidebar" | "mobile";
}) {
  const pathname = usePathname();
  const onDark = isMapRoute(pathname);
  if (variant === "mobile") {
    // Barra inferior tipo app: al alcance del pulgar y siempre visible.
    return (
      <nav
        aria-label="Navegación principal"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_rgba(27,59,95,0.08)] backdrop-blur md:hidden"
      >
        <ul className="mx-auto flex max-w-lg">
          {items.map(({ href, label }) => {
            const active = pathname === href || pathname.startsWith(`${href}/`);
            return (
              <li key={href} className="min-w-0 flex-1">
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex min-h-15 flex-col items-center justify-center gap-1 px-0.5 pt-2 pb-1.5 text-[11px] leading-none font-medium transition-colors duration-200 touch-manipulation",
                    active ? "font-semibold text-primary" : "text-muted-foreground active:text-foreground",
                  )}
                >
                  <span className="relative isolate grid h-7 w-12 place-items-center">
                    {active ? (
                      <motion.span
                        layoutId="nav-pill-mobile"
                        transition={SPRING_SNAPPY}
                        className="absolute inset-0 -z-10 rounded-full bg-[#E3F1FC]"
                        aria-hidden="true"
                      />
                    ) : null}
                    {iconForHref(href)}
                  </span>
                  <span className="max-w-full truncate">{SHORT_LABELS[label] ?? label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    );
  }

  return (
    <nav aria-label="Navegación principal" className="flex flex-col gap-1.5 px-3">
      {items.map(({ href, label }) => {
        const active = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "group/nav relative isolate flex min-h-11 items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors duration-200",
              active
                ? "font-semibold text-primary-foreground"
                : onDark
                  ? "text-white/80 hover:bg-white/10 hover:text-white"
                  : "text-foreground/75 hover:bg-secondary hover:text-foreground",
            )}
          >
            {active ? (
              <motion.span
                layoutId="nav-pill-sidebar"
                transition={SPRING_SNAPPY}
                className="absolute inset-0 -z-10 rounded-xl bg-primary shadow-[0_6px_18px_rgba(30,108,184,0.25)]"
                aria-hidden="true"
              />
            ) : null}
            <span className="transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/nav:translate-x-0.5">
              {iconForHref(href)}
            </span>
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
