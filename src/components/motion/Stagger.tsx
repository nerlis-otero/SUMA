"use client";

import { motion, type Variants } from "motion/react";
import type { ReactNode } from "react";

import { DURATION, EASE_ENTER, STAGGER } from "@/components/motion/tokens";

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: STAGGER, delayChildren: 0.06 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: DURATION.slow, ease: EASE_ENTER } },
};

/**
 * Contenedor que escalona la entrada de sus StaggerItem al montar.
 * Usar en listas y grids de tarjetas; un solo escalonado por pantalla.
 */
export function Stagger({
  children,
  className,
  as = "div",
}: {
  children: ReactNode;
  className?: string;
  as?: "div" | "ul" | "ol";
}) {
  const Component = as === "ul" ? motion.ul : as === "ol" ? motion.ol : motion.div;
  return (
    <Component className={className} variants={container} initial="hidden" animate="show">
      {children}
    </Component>
  );
}

export function StaggerItem({
  children,
  className,
  as = "div",
}: {
  children: ReactNode;
  className?: string;
  as?: "div" | "li";
}) {
  const Component = as === "li" ? motion.li : motion.div;
  return (
    <Component className={className} variants={item}>
      {children}
    </Component>
  );
}
