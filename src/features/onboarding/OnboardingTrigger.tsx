"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import type { UserRole } from "@/features/auth/roles";
import { ONBOARDING_CONTENT } from "./content";
import { OnboardingPanel } from "./OnboardingPanel";

interface OnboardingTriggerProps {
  role: UserRole;
}

/** Boton de ayuda que vuelve a abrir la guia del rol. */
export function OnboardingTrigger({ role }: OnboardingTriggerProps) {
  const [isOpen, setIsOpen] = useState(false);
  // La key cambia en cada apertura para que la guia empiece en el paso 1,
  // sin desmontar el panel mientras se anima el cierre.
  const [openCount, setOpenCount] = useState(0);
  const close = () => setIsOpen(false);
  const open = () => {
    setOpenCount((n) => n + 1);
    setIsOpen(true);
  };

  return (
    <>
      <Button
        variant="outline"
        size="icon-sm"
        onClick={open}
        className="rounded-full text-primary hover:bg-[#E3F1FC]"
        aria-label="Abrir guía de uso"
        title="Guía de uso"
      >
        <svg viewBox="0 0 20 20" fill="none" className="size-[18px]" aria-hidden="true">
          <circle cx="10" cy="10" r="7.25" stroke="currentColor" strokeWidth="1.6" />
          <path
            d="M7.9 7.7C8.1 6.7 9 6 10.1 6C11.3 6 12.2 6.8 12.2 7.9C12.2 9.4 10.2 9.6 10.2 11.1"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <circle cx="10.2" cy="13.8" r="0.95" fill="currentColor" />
        </svg>
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <OnboardingPanel
          key={openCount}
          content={ONBOARDING_CONTENT[role]}
          dismissLabel="Cerrar"
          finishLabel="Listo"
          onDismiss={close}
          onFinish={close}
        />
      </Dialog>
    </>
  );
}
