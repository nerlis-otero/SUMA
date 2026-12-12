"use client";

import { useState, useSyncExternalStore } from "react";

const STORAGE_KEY = "onboarding_completed";

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
}

function readCompleted(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

export function useOnboardingState() {
  // En el servidor se asume vista para que la guia solo se abra tras hidratar.
  const completed = useSyncExternalStore(subscribe, readCompleted, () => true);
  const [dismissed, setDismissed] = useState(false);

  const markCompleted = () => {
    try {
      localStorage.setItem(STORAGE_KEY, "true");
    } catch {
      // Sin almacenamiento la guia se cierra solo durante esta visita.
    }
    setDismissed(true);
  };

  return { isOpen: !completed && !dismissed, markCompleted };
}
