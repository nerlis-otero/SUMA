"use client";

import { motion } from "motion/react";
import { useState } from "react";

import {
  SUMA_MARK_PARTS,
  SUMA_STACKED_ICON_OFFSET,
  SUMA_STACKED_VIEWBOX,
  SUMA_STACKED_WORDMARK,
  type SumaMarkPart,
  type SumaMarkPath,
} from "@/components/brand/suma-mark-parts";
import { cn } from "@/lib/utils";

/** Todo el icono menos la flecha; la ola y la ciudad quedan delante de ella. */
const STATIC_PARTS: readonly SumaMarkPart[] = [
  "skyline",
  "bottleBase",
  "bottleBody",
  "bottleCap",
  "waveLow",
  "waveCrest",
];

/**
 * Centro del circulo que traza la flecha, en % de la caja del logo apilado
 * (icono: 51% x 48% de 660 x 648, desplazado 169 en x dentro de 998 x 939).
 */
const ARROW_ORIGIN = "50.66% 33.1%";

/** Arranque suave y frenado largo: el giro se ve completo mientras sale de la ola. */
const EASE_SWEEP = [0.33, 0, 0.15, 1] as const;

function Paths({ paths }: { paths: readonly SumaMarkPath[] }) {
  return paths.map((path, index) => (
    <path
      key={index}
      d={path.d}
      fill={path.fill}
      transform={path.transform}
      fillRule="evenodd"
    />
  ));
}

/**
 * Logo apilado del sidebar: al entrar a la app la flecha nace detras de la ola
 * y gira hasta cerrar el ciclo. Al pasar el cursor se repite.
 * Con prefers-reduced-motion (MotionConfig) solo queda el fundido.
 */
export function SidebarLogo({ className }: { className?: string }) {
  const [run, setRun] = useState(0);
  const [playing, setPlaying] = useState(true);

  return (
    <span
      role="img"
      aria-label="SUMA"
      className={cn(
        "relative inline-block aspect-[998/939] transition-transform duration-300 hover:scale-[1.03] motion-reduce:transition-none motion-reduce:hover:scale-100",
        className,
      )}
      onMouseEnter={() => {
        if (playing) return;
        setPlaying(true);
        setRun((value) => value + 1);
      }}
    >
      {/* Flecha detras: sale de la ola girando en sentido horario */}
      <motion.span
        key={run}
        aria-hidden="true"
        className="absolute inset-0"
        style={{ transformOrigin: ARROW_ORIGIN }}
        initial={{ rotate: -200, scale: 0.55, opacity: 0 }}
        animate={{ rotate: 0, scale: 1, opacity: 1 }}
        transition={{
          rotate: { duration: 1.4, ease: EASE_SWEEP, delay: 0.15 },
          scale: { duration: 1.4, ease: EASE_SWEEP, delay: 0.15 },
          opacity: { duration: 0.2, ease: "easeOut", delay: 0.15 },
        }}
        onAnimationComplete={() => setPlaying(false)}
      >
        <svg viewBox={SUMA_STACKED_VIEWBOX} className="block size-full">
          <g transform={SUMA_STACKED_ICON_OFFSET}>
            <Paths paths={SUMA_MARK_PARTS.arrow} />
          </g>
        </svg>
      </motion.span>

      {/* Ola, botella, ciudad y palabra SUMA, fijas y por delante */}
      <svg viewBox={SUMA_STACKED_VIEWBOX} aria-hidden="true" className="relative block size-full">
        <g transform={SUMA_STACKED_ICON_OFFSET}>
          {STATIC_PARTS.map((name) => (
            <Paths key={name} paths={SUMA_MARK_PARTS[name]} />
          ))}
        </g>
        <Paths paths={SUMA_STACKED_WORDMARK} />
      </svg>
    </span>
  );
}
