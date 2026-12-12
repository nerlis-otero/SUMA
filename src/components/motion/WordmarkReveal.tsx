"use client";

import { motion, useReducedMotion } from "motion/react";

import { EASE_EXPO } from "@/components/motion/tokens";
import { cn } from "@/lib/utils";

/** Fraccion del ancho del logo horizontal que ocupa el icono (viewBox 1285, icono 660). */
const ICON_SHARE = 660 / 1285;
const WORDMARK_HIDDEN = `inset(0% ${((1 - ICON_SHARE) * 100).toFixed(2)}% 0% 0%)`;

/**
 * Logo horizontal con el icono fijo desde el inicio y la palabra SUMA que se
 * descubre con un barrido de izquierda a derecha al cargar.
 */
export function HorizontalLogoReveal({ className }: { className?: string }) {
  const reduce = useReducedMotion();

  return (
    <span className="relative inline-block transition-transform duration-300 hover:scale-[1.03] motion-reduce:transition-none motion-reduce:hover:scale-100">
      <motion.img
        src="/marca/suma-logo-horizontal.svg"
        alt="SUMA"
        width={1285}
        height={648}
        className={cn("block object-contain", className)}
        initial={{ clipPath: WORDMARK_HIDDEN }}
        animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
        transition={reduce ? { duration: 0 } : { duration: 0.8, ease: EASE_EXPO, delay: 0.2 }}
      />
    </span>
  );
}
