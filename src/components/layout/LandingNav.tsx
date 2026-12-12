"use client";

import { useState } from "react";

import { cn } from "@/lib/utils";

type LandingLink = { href: string; label: string };

/**
 * Barra superior de la portada como selector de secciones: tocar un enlace
 * muestra SOLO esa sección en pantalla (con scrollspy retirado: ya no hay
 * scroll entre secciones, hay cambio de vista). El activo se subraya.
 */
export function LandingNav({
  links,
  activeId,
  onSelect,
}: {
  links: readonly LandingLink[];
  activeId: string;
  onSelect: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);

  function go(href: string) {
    onSelect(href.slice(1));
    setOpen(false);
  }

  return (
    <>
      <nav aria-label="Navegación principal" className="hidden items-center gap-6 md:flex">
        {links.map((item) => {
          const isActive = activeId === item.href.slice(1);
          return (
            <a
              key={item.href}
              href={item.href}
              aria-current={isActive ? "true" : undefined}
              onClick={(e) => {
                e.preventDefault();
                go(item.href);
              }}
              className={cn(
                "group relative py-1 text-sm transition-colors",
                isActive
                  ? "font-semibold text-[#1B3B5F]"
                  : "font-medium text-[#3C5C7D] hover:text-[#257BC0]",
              )}
            >
              {item.label}
              <span
                aria-hidden="true"
                className={cn(
                  "absolute inset-x-0 -bottom-0.5 h-0.5 origin-left rounded-full bg-[#257BC0] transition-transform duration-300 motion-reduce:transition-none",
                  isActive ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100",
                )}
              />
            </a>
          );
        })}
      </nav>

      <details
        className="group relative md:hidden"
        open={open}
        onToggle={(e) => setOpen((e.target as HTMLDetailsElement).open)}
      >
        <summary
          aria-label="Abrir menú de navegación"
          className="inline-flex min-h-11 cursor-pointer list-none items-center gap-1.5 rounded-full px-3 text-sm font-semibold whitespace-nowrap text-[#1B3B5F] ring-1 ring-[#C8DEF1] transition-colors hover:bg-[#E5F2FB] sm:px-4 [&::-webkit-details-marker]:hidden"
        >
          Menú
          <span aria-hidden="true" className={cn("transition-transform", open && "rotate-180")}>▾</span>
        </summary>
        <nav
          aria-label="Navegación móvil"
          className="absolute right-0 top-full z-40 mt-2 flex w-56 flex-col rounded-2xl bg-white p-2 shadow-[0_16px_40px_rgba(27,59,95,0.18)] ring-1 ring-[#D5E6F5]"
        >
          {links.map((item) => {
            const isActive = activeId === item.href.slice(1);
            return (
              <a
                key={item.href}
                href={item.href}
                aria-current={isActive ? "true" : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  go(item.href);
                }}
                className={cn(
                  "inline-flex min-h-11 items-center rounded-xl px-3 text-sm hover:bg-[#E5F2FB] hover:text-[#1B3B5F]",
                  isActive ? "bg-[#E5F2FB] font-bold text-[#1B3B5F]" : "font-medium text-[#385778]",
                )}
              >
                {item.label}
              </a>
            );
          })}
          <a
            href="/impacto"
            onClick={() => setOpen(false)}
            className="inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-medium text-[#385778] hover:bg-[#E5F2FB] hover:text-[#1B3B5F]"
          >
            Impacto
          </a>
        </nav>
      </details>
    </>
  );
}
