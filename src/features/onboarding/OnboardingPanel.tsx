"use client";

import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";

import { DURATION, EASE_MOVE, SPRING_SNAPPY } from "@/components/motion/tokens";
import { Button } from "@/components/ui/button";
import { DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { OnboardingContent } from "./content";

/**
 * Cuerpo comun de la guia de bienvenida (dialogo automatico y boton de ayuda).
 * Los pasos se deslizan en la direccion de avance; los puntos de progreso
 * comparten una pastilla que se desplaza con resorte.
 */
export function OnboardingPanel({
  content,
  dismissLabel,
  finishLabel,
  onDismiss,
  onFinish,
}: {
  content: OnboardingContent;
  dismissLabel: string;
  finishLabel: string;
  onDismiss: () => void;
  onFinish: () => void;
}) {
  const [[stepIndex, direction], setStep] = useState<[number, number]>([0, 1]);
  const nextRef = useRef<HTMLButtonElement>(null);
  const total = content.steps.length;
  const step = content.steps[stepIndex];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === total - 1;

  const goTo = (next: number) => {
    if (next < 0 || next >= total || next === stepIndex) return;
    setStep([next, next > stepIndex ? 1 : -1]);
  };

  return (
    <DialogContent
      initialFocus={nextRef}
      className="gap-0 overflow-hidden rounded-3xl bg-white p-0 shadow-[0_24px_60px_rgba(27,59,95,0.22)] ring-1 ring-[#D5E6F5] sm:max-w-md">
      <div className="space-y-1.5 px-6 pt-6 pr-14">
        <p className="text-xs font-semibold text-primary" aria-live="polite">
          Paso {stepIndex + 1} de {total}
        </p>
        <DialogTitle className="text-xl leading-tight font-bold tracking-tight text-[#1B3B5F]">
          {content.title}
        </DialogTitle>
        <DialogDescription className="text-sm leading-relaxed text-[#4C6B8A]">
          {content.subtitle}
        </DialogDescription>
      </div>

      <div className="relative mx-6 mt-5 min-h-48 overflow-hidden rounded-2xl bg-gradient-to-br from-[#EEF7FD] to-[#E3F1FC] ring-1 ring-[#D5E6F5]">
        <AnimatePresence mode="popLayout" initial={false} custom={direction}>
          <motion.div
            key={stepIndex}
            custom={direction}
            variants={{
              enter: (d: number) => ({ opacity: 0, x: d * 48, filter: "blur(2px)" }),
              center: { opacity: 1, x: 0, filter: "blur(0px)" },
              exit: (d: number) => ({ opacity: 0, x: d * -48, filter: "blur(2px)" }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: DURATION.base, ease: EASE_MOVE }}
            className="flex flex-col items-center px-5 py-6 text-center"
          >
            <span
              className="mb-3 grid size-14 place-items-center rounded-full bg-white text-2xl shadow-[0_6px_18px_rgba(27,59,95,0.1)] ring-1 ring-[#D5E6F5]"
              aria-hidden="true"
            >
              {step.icon}
            </span>
            <h3 className="text-base font-bold text-[#1B3B5F]">{step.title}</h3>
            <p className="mt-1.5 max-w-xs text-sm leading-relaxed text-[#4C6B8A]">
              {step.description}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex justify-center gap-1 px-6 pt-4" role="group" aria-label="Pasos de la guía">
        {content.steps.map((s, index) => (
          <button
            key={s.title}
            type="button"
            onClick={() => goTo(index)}
            aria-label={`Ir al paso ${index + 1}: ${s.title}`}
            aria-current={index === stepIndex ? "step" : undefined}
            className="grid h-6 place-items-center px-0.5 outline-none focus-visible:rounded-full focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <span
              className={`relative block h-2 rounded-full transition-[width,background-color] duration-200 ${
                index === stepIndex ? "w-6" : "w-2"
              } ${index < stepIndex ? "bg-[#86C23B]" : "bg-[#D5E6F5]"}`}
            >
              {index === stepIndex ? (
                <motion.span
                  layoutId="onboarding-dot"
                  transition={SPRING_SNAPPY}
                  className="absolute inset-0 rounded-full bg-primary"
                />
              ) : null}
            </span>
          </button>
        ))}
      </div>

      <div className="mt-5 flex items-center justify-between gap-2 border-t border-[#E6F0FA] bg-[#F7FBFF] px-6 py-4">
        <Button variant="ghost" onClick={onDismiss} className="rounded-full text-[#4C6B8A]">
          {dismissLabel}
        </Button>
        <div className="flex gap-2">
          {!isFirst ? (
            <Button variant="outline" onClick={() => goTo(stepIndex - 1)} className="rounded-full">
              Anterior
            </Button>
          ) : null}
          <Button
            ref={nextRef}
            onClick={() => (isLast ? onFinish() : goTo(stepIndex + 1))}
            className="min-w-28 rounded-full font-semibold"
          >
            {isLast ? finishLabel : "Siguiente"}
          </Button>
        </div>
      </div>
    </DialogContent>
  );
}
