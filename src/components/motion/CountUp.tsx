"use client";

import { useEffect, useState } from "react";

const kg = new Intl.NumberFormat("es-CO", { maximumFractionDigits: 2 });
const cop = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0,
});
const entero = new Intl.NumberFormat("es-CO", { maximumFractionDigits: 0 });

function formatear(value: number, formato: "int" | "kg" | "cop"): string {
  if (formato === "kg") return `${kg.format(value)} kg`;
  if (formato === "cop") return cop.format(value);
  return entero.format(value);
}

/** Anima un numero desde 0 hasta su valor al montar (respeta reduced-motion). */
export function CountUp({
  value,
  format = "int",
  duration = 900,
  className,
}: {
  value: number;
  format?: "int" | "kg" | "cop";
  duration?: number;
  className?: string;
}) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || value <= 0) {
      const rafId = requestAnimationFrame(() => setDisplay(value));
      return () => cancelAnimationFrame(rafId);
    }
    let raf = 0;
    const start = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(value * eased);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);

  return <span className={className}>{formatear(display, format)}</span>;
}
