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
      className={
        // En movil es una hoja inferior a todo el ancho (alcance del pulgar);
        // desde sm vuelve a ser un dialogo centrado.
        "grid max-h-[calc(100dvh-1rem)] grid-rows-[minmax(0,1fr)_auto] gap-0 overflow-hidden rounded-3xl bg-white p-0 shadow-[0_24px_60px_rgba(27,59,95,0.22)] ring-1 ring-border sm:max-w-md " +
        "max-sm:top-auto max-sm:bottom-0 max-sm:max-w-none max-sm:translate-y-0 max-sm:rounded-b-none max-sm:data-open:slide-in-from-bottom-8 max-sm:data-open:zoom-in-100 max-sm:data-closed:slide-out-to-bottom-8 max-sm:data-closed:zoom-out-100"
      }
    >
      <div className="min-h-0 overflow-y-auto overscroll-contain pb-1">
      <span aria-hidden="true" className="mx-auto mt-2.5 block h-1.5 w-10 rounded-full bg-border sm:hidden" />
      <div className="space-y-1.5 px-5 pt-4 pr-14 sm:px-6 sm:pt-6">
        <p className="text-xs font-semibold text-primary" aria-live="polite">
          Paso {stepIndex + 1} de {total}
        </p>
        <DialogTitle className="text-xl leading-tight font-bold tracking-tight text-foreground">
          {content.title}
        </DialogTitle>
        <DialogDescription className="text-sm leading-relaxed text-muted-foreground">
          {content.subtitle}
        </DialogDescription>
      </div>

      <div className="relative mx-5 mt-4 min-h-44 overflow-hidden rounded-2xl sm:mx-6 sm:mt-5 sm:min-h-48 bg-gradient-to-br from-[#EEF7FD] to-[#E3F1FC] ring-1 ring-border">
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
            className="flex flex-col items-center px-4 py-5 text-center sm:px-5 sm:py-6"
          >
            <span
              className="mb-3 grid size-14 place-items-center rounded-full bg-white text-2xl shadow-[0_6px_18px_rgba(27,59,95,0.1)] ring-1 ring-border"
              aria-hidden="true"
            >
              {step.icon}
            </span>
            <h3 className="text-base font-bold text-foreground">{step.title}</h3>
            <p className="mt-1.5 max-w-xs text-sm leading-relaxed text-muted-foreground">
              {step.description}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex justify-center gap-1 px-6 pt-3 pb-3 sm:pt-4 sm:pb-5" role="group" aria-label="Pasos de la guía">
        {content.steps.map((s, index) => (
          <button
            key={s.title}
            type="button"
            onClick={() => goTo(index)}
            aria-label={`Ir al paso ${index + 1}: ${s.title}`}
            aria-current={index === stepIndex ? "step" : undefined}
            className="grid h-6 place-items-center px-0.5 outline-none focus-visible:rounded-full focus-visible:ring-3 focus-visible:ring-ring"
          >
            <span
              className={`relative block h-2 rounded-full transition-[width,background-color] duration-200 ${
                index === stepIndex ? "w-6" : "w-2"
              } ${index < stepIndex ? "bg-[#86C23B]" : "bg-border"}`}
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

      </div>

      <div className="flex flex-col-reverse gap-2 border-t border-[#E6F0FA] bg-[#F7FBFF] px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-4">
        <Button variant="ghost" onClick={onDismiss} className="rounded-full text-muted-foreground">
          {dismissLabel}
        </Button>
        <div className="flex gap-2">
          {!isFirst ? (
            <Button
              variant="outline"
              onClick={() => goTo(stepIndex - 1)}
              className="flex-1 rounded-full sm:flex-none"
            >
              Anterior
            </Button>
          ) : null}
          <Button
            ref={nextRef}
            onClick={() => (isLast ? onFinish() : goTo(stepIndex + 1))}
            className="flex-1 rounded-full font-semibold sm:min-w-28 sm:flex-none"
          >
            {isLast ? finishLabel : "Siguiente"}
          </Button>
        </div>
      </div>
    </DialogContent>
  );
}
