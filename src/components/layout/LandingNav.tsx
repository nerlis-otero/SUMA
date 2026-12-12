"use client";

import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

type LandingLink = { href: string; label: string };

/**
 * Navegacion de la portada con scrollspy: subraya la seccion que estas
 * leyendo al hacer scroll (IntersectionObserver) y cierra el menu movil
 * al tocar un enlace. La pagina es una sola pantalla deslizable.
 */
export function LandingNav({ links }: { links: readonly LandingLink[] }) {
  const [active, setActive] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const ids = links.map((l) => l.href.slice(1)).filter(Boolean);
    const sections = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (sections.length === 0) return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0 },
    );
    sections.forEach((section) => io.observe(section));
    return () => io.disconnect();
  }, [links]);

  // El menu movil (<details>) se cierra con Escape o al tocar fuera de el.
  const detailsRef = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpen(false);
      detailsRef.current?.querySelector("summary")?.focus();
    }
    function onPointer(event: PointerEvent) {
      if (!detailsRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  return (
    <>
      <nav aria-label="Navegación principal" className="hidden items-center gap-6 md:flex">
        {links.map((item) => {
          const isActive = active === item.href.slice(1);
          return (
            <a
              key={item.href}
              href={item.href}
              aria-current={isActive ? "true" : undefined}
              onClick={() => setActive(item.href.slice(1))}
              className={cn(
                "group relative py-1 text-sm transition-colors",
                isActive
                  ? "font-semibold text-[#1B3B5F]"
                  : "font-medium text-[#3C5C7D] hover:text-primary",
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
        ref={detailsRef}
        className="group md:hidden"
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
          className="absolute top-full right-4 z-40 mt-2 flex w-56 max-w-[calc(100vw-2rem)] flex-col rounded-2xl bg-white p-2 shadow-[0_16px_40px_rgba(27,59,95,0.18)] ring-1 ring-[#D5E6F5]"
        >
          {links.map((item) => {
            const isActive = active === item.href.slice(1);
            return (
              <a
                key={item.href}
                href={item.href}
                aria-current={isActive ? "true" : undefined}
                onClick={() => {
                  setActive(item.href.slice(1));
                  setOpen(false);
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
