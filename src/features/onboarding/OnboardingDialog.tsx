"use client";

import { Dialog } from "@/components/ui/dialog";
import type { UserRole } from "@/features/auth/roles";
import { ONBOARDING_CONTENT } from "./content";
import { useOnboardingState } from "./hooks";
import { OnboardingPanel } from "./OnboardingPanel";

interface OnboardingDialogProps {
  role: UserRole;
}

/** Guia que se abre sola en la primera visita; Esc u Omitir la marcan como vista. */
export function OnboardingDialog({ role }: OnboardingDialogProps) {
  const { isOpen, markCompleted } = useOnboardingState();

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) markCompleted(); }}>
      <OnboardingPanel
        content={ONBOARDING_CONTENT[role]}
        dismissLabel="Omitir"
        finishLabel="Comenzar"
        onDismiss={markCompleted}
        onFinish={markCompleted}
      />
    </Dialog>
  );
}
