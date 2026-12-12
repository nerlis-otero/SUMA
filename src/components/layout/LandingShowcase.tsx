"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";

import { SumaLogo } from "@/components/brand/SumaLogo";

import { LandingNav } from "./LandingNav";

type SectionId = "inicio" | "como-funciona" | "beneficios" | "sobre-suma";

const SECTION_IDS: SectionId[] = ["inicio", "como-funciona", "beneficios", "sobre-suma"];

function isSectionId(value: string): value is SectionId {
  return (SECTION_IDS as string[]).includes(value);
}

/**
 * Portada como vitrina de una sola sección a la vez: el menú superior cambia
 * la vista (Inicio / Cómo funciona / Beneficios / Sobre SUMA) ocupando todo
 * el espacio entre el header y el footer, sin scroll entre secciones.
 * El contenido de cada sección llega ya renderizado desde el servidor
 * (mismo diseño e iconos de siempre); aquí solo se alterna su visibilidad.
 * La URL guarda el #seccion y funciona con atrás/adelante del navegador.
 */
export function LandingShowcase({
  links,
  inicio,
  beneficios,
  comoFunciona,
  sobreSuma,
}: {
  links: readonly { href: string; label: string }[];
  inicio: ReactNode;
  beneficios: ReactNode;
  comoFunciona: ReactNode;
  sobreSuma: ReactNode;
}) {
  const [active, setActive] = useState<SectionId>("inicio");

  useEffect(() => {
    const fromHash = () => {
      const id = window.location.hash.slice(1);
      if (isSectionId(id)) setActive(id);
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, []);

  function select(id: string) {
    if (!isSectionId(id)) return;
    setActive(id);
    window.history.pushState(null, "", `#${id}`);
    window.scrollTo({ top: 0 });
  }

  const sections: { id: SectionId; node: ReactNode }[] = [
    { id: "inicio", node: inicio },
    { id: "como-funciona", node: comoFunciona },
    { id: "beneficios", node: beneficios },
    { id: "sobre-suma", node: sobreSuma },
  ];

  return (
    <>
      <header className="sticky top-0 z-30 px-4 pt-4">
        <div className="suma-fade mx-auto flex max-w-6xl items-center justify-between gap-2 rounded-full bg-white/95 px-3 py-2 shadow-[0_8px_30px_rgba(27,59,95,0.08)] ring-1 ring-[#D5E6F5] backdrop-blur sm:gap-4 sm:px-6 sm:py-2.5">
          <Link href="/" className="shrink-0" aria-label="SUMA — Inicio">
            <SumaLogo markClassName="h-8 w-auto min-[400px]:h-9 sm:h-12" />
          </Link>

          <LandingNav links={links} activeId={active} onSelect={select} />

          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/login"
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-gradient-to-r from-success to-success-dark px-3 py-2 text-sm font-semibold whitespace-nowrap text-white shadow-sm transition-all hover:brightness-105 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#82BE37]/50 sm:px-5"
            >
              <svg
                viewBox="0 0 20 20"
                fill="none"
                className="hidden size-4 min-[400px]:block"
                aria-hidden="true"
              >
                <circle cx="10" cy="6.5" r="3" stroke="currentColor" strokeWidth="1.7" />
                <path
                  d="M4.5 16.5C4.5 13.7 6.9 11.5 10 11.5C13.1 11.5 15.5 13.7 15.5 16.5"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                />
              </svg>
              Iniciar sesión
            </Link>
          </div>
        </div>
      </header>

      <main className="flex flex-1 flex-col">
        <div key={active} className="suma-fade flex flex-1 flex-col justify-center">
          {sections.map((section) => (
            <div key={section.id} hidden={active !== section.id} className="w-full">
              {section.node}
            </div>
          ))}
        </div>
      </main>
    </>
  );
}
