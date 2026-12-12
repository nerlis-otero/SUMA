"use client";

import { useState } from "react";

const STORAGE_KEY = "onboarding_completed";

function getInitialState(): boolean {
  if (typeof window === "undefined") return true;

  try {
    const completed = localStorage.getItem(STORAGE_KEY);
    return completed !== "true";
  } catch {
    return true;
  }
}

export function useOnboardingState() {
  const [isOpen, setIsOpen] = useState(getInitialState);

  const markCompleted = () => {
    try {
      localStorage.setItem(STORAGE_KEY, "true");
    } catch {
      // Handle localStorage unavailable gracefully
    }
    setIsOpen(false);
  };

  const resetOnboarding = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Handle localStorage unavailable gracefully
    }
    setIsOpen(true);
  };

  return {
    isOpen,
    setIsOpen,
    markCompleted,
    resetOnboarding,
  };
}
