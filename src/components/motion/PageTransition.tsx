"use client";

import { motion } from "motion/react";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { DURATION, EASE_ENTER } from "@/components/motion/tokens";

/**
 * Entrada suave del contenido en cada cambio de ruta dentro del shell.
 * El layout persiste entre rutas, asi que la key por pathname reinicia la entrada.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return (
    <motion.div
      key={pathname}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: DURATION.slow, ease: EASE_ENTER }}
    >
      {children}
    </motion.div>
  );
}
