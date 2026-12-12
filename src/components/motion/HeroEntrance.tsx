"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";

import { useLogoIntroDelay } from "@/components/motion/LogoIntro";
import { EASE_EXPO } from "@/components/motion/tokens";

type Word = { text: string; className?: string };

/**
 * Titular que entra palabra por palabra (subida corta + desenfoque que se aclara).
 * Es el unico momento orquestado de la portada; el resto de la pagina es sobrio.
 */
export function HeroTitle({ words, className }: { words: Word[]; className?: string }) {
  const introDelay = useLogoIntroDelay();
  return (
    <h1 className={className} aria-label={words.map((w) => w.text).join(" ")}>
      {words.map((word, index) => (
        <span key={`${word.text}-${index}`} aria-hidden="true">
          <motion.span
            className={`inline-block ${word.className ?? ""}`}
            initial={{ opacity: 0, y: "0.35em", filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.7, ease: EASE_EXPO, delay: introDelay + 0.08 + index * 0.06 }}
          >
            {word.text}
          </motion.span>
          {index < words.length - 1 ? " " : null}
        </span>
      ))}
    </h1>
  );
}

/** Aparicion escalonada de bloques del hero despues del titular. */
export function HeroFade({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  /** Retraso en segundos. */
  delay?: number;
  className?: string;
}) {
  const introDelay = useLogoIntroDelay();
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: EASE_EXPO, delay: introDelay + delay }}
    >
      {children}
    </motion.div>
  );
}

/** La foto se descubre de abajo hacia arriba y se asienta con un leve zoom. */
export function HeroMedia({ children, className }: { children: ReactNode; className?: string }) {
  const introDelay = useLogoIntroDelay();
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, clipPath: "inset(18% 0% 0% 0% round 2rem)" }}
      animate={{ opacity: 1, clipPath: "inset(0% 0% 0% 0% round 2rem)" }}
      transition={{ duration: 1, ease: EASE_EXPO, delay: introDelay + 0.25 }}
    >
      <motion.div
        initial={{ scale: 1.08 }}
        animate={{ scale: 1 }}
        transition={{ duration: 1.4, ease: EASE_EXPO, delay: introDelay + 0.25 }}
        className="relative h-full w-full"
      >
        {children}
      </motion.div>
    </motion.div>
  );
}
