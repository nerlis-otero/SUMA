"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";

import { DURATION, EASE_EXPO } from "@/components/motion/tokens";

/**
 * Revela su contenido una sola vez cuando entra en pantalla (fundido, leve
 * subida y desenfoque que se aclara). Con reduced-motion solo se desvanece.
 */
export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  /** Retraso en milisegundos. */
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 18, filter: "blur(4px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, amount: 0.15, margin: "0px 0px -40px 0px" }}
      transition={{ duration: DURATION.hero, ease: EASE_EXPO, delay: delay / 1000 }}
    >
      {children}
    </motion.div>
  );
}
