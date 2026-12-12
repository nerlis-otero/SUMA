"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { UserRole } from "@/features/auth/roles";
import { ONBOARDING_CONTENT } from "./content";

interface OnboardingTriggerProps {
  role: UserRole;
}

export function OnboardingTrigger({ role }: OnboardingTriggerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const content = ONBOARDING_CONTENT[role];

  const step = content.steps[currentStep];
  const isLastStep = currentStep === content.steps.length - 1;
  const isFirstStep = currentStep === 0;

  const handleNext = () => {
    if (isLastStep) {
      setIsOpen(false);
      setCurrentStep(0);
    } else {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (!isFirstStep) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleClose = () => {
    setIsOpen(false);
    setCurrentStep(0);
  };

  const handleEscape = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      handleClose();
    }
  };

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setIsOpen(true)}
        className="rounded-full border border-[#D5E6F5] text-[#257BC0] hover:bg-[#E3F1FC] h-8 w-8 p-0 flex items-center justify-center"
        title="Abrir guía de bienvenida"
      >
        <svg
          viewBox="0 0 20 20"
          fill="currentColor"
          className="size-4"
        >
          <path
            fillRule="evenodd"
            d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
            clipRule="evenodd"
          />
        </svg>
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent
          className="max-w-md rounded-xl border-2 border-[#E6F0FA] bg-white/98 shadow-lg backdrop-blur"
          onKeyDown={handleEscape}
        >
          <DialogHeader className="space-y-3">
            <div className="flex items-center justify-between">
              <DialogTitle className="text-xl font-bold text-[#1B3B5F]">
                {content.title}
              </DialogTitle>
              <span
                className="text-xs font-semibold text-[#257BC0] bg-[#E3F1FC] px-2.5 py-1 rounded-full"
                aria-label={`Paso ${currentStep + 1} de ${content.steps.length}`}
              >
                {currentStep + 1}/{content.steps.length}
              </span>
            </div>
            <DialogDescription className="text-sm text-gray-600">
              {currentStep === 0 ? content.subtitle : ""}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="rounded-lg bg-gradient-to-br from-[#F0F7FF] to-[#E8F3FF] p-4 text-center">
              <div className="text-4xl mb-3">{step.icon}</div>
              <h3 className="text-lg font-semibold text-[#1B3B5F] mb-2">
                {step.title}
              </h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                {step.description}
              </p>
            </div>

            {/* Indicador de progreso visual */}
            <div className="flex gap-1.5 justify-center px-2">
              {content.steps.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentStep(index)}
                  className={`h-2 rounded-full transition-all ${
                    index === currentStep
                      ? "bg-[#257BC0] w-6"
                      : index < currentStep
                        ? "bg-[#86C23B] w-2"
                        : "bg-[#D5E6F5] w-2"
                  }`}
                  aria-label={`Ir al paso ${index + 1}`}
                />
              ))}
            </div>
          </div>

          <DialogFooter className="flex gap-2 sm:gap-2">
            {!isFirstStep && (
              <Button
                variant="outline"
                onClick={handlePrevious}
                className="rounded-lg border border-[#D5E6F5] text-[#1B3B5F] hover:bg-[#F0F7FF]"
              >
                Anterior
              </Button>
            )}
            <Button
              variant="outline"
              onClick={handleClose}
              className="rounded-lg border border-[#D5E6F5] text-[#1B3B5F] hover:bg-[#F0F7FF]"
            >
              Cerrar
            </Button>
            <Button
              onClick={handleNext}
              className="rounded-lg bg-[#257BC0] hover:bg-[#1a5a9e] text-white font-semibold"
            >
              {isLastStep ? "Listo" : "Siguiente"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
