"use client";

import { useState, useSyncExternalStore } from "react";

// Una marca por persona: en un mismo navegador pueden entrar varias cuentas
// (demo, telefono compartido) y cada una debe ver su guia la primera vez.
function storageKey(userId: string) {
  return `onboarding_completed:${userId}`;
}

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
}

function readCompleted(userId: string): boolean {
  try {
    return localStorage.getItem(storageKey(userId)) === "true";
  } catch {
    return false;
  }
}

export function useOnboardingState(userId: string) {
  // En el servidor se asume vista para que la guia solo se abra tras hidratar.
  const completed = useSyncExternalStore(subscribe, () => readCompleted(userId), () => true);
  const [dismissed, setDismissed] = useState(false);

  const markCompleted = () => {
    try {
      localStorage.setItem(storageKey(userId), "true");
    } catch {
      // Sin almacenamiento la guia se cierra solo durante esta visita.
    }
    setDismissed(true);
  };

  return { isOpen: !completed && !dismissed, markCompleted };
}
