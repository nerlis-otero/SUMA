"use client";

import { useEffect, useState, type ReactNode } from "react";

/** Anillo de nivel: se llena hasta `pct` al montar (respeta reduced-motion via CSS). */
export function LevelRing({
  pct,
  children,
}: {
  pct: number;
  children: ReactNode;
}) {
  const [shown, setShown] = useState(0);
  const r = 48;
  const circumference = 2 * Math.PI * r;

  useEffect(() => {
    const raf = requestAnimationFrame(() => setShown(Math.min(100, Math.max(0, pct))));
    return () => cancelAnimationFrame(raf);
  }, [pct]);

  return (
    <div className="relative grid size-28 shrink-0 place-items-center">
      <svg viewBox="0 0 120 120" className="absolute inset-0 size-full -rotate-90">
        <defs>
          <linearGradient id="suma-level-gradient" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#82BE37" />
            <stop offset="100%" stopColor="#257BC0" />
          </linearGradient>
        </defs>
        <circle cx="60" cy="60" r={r} fill="none" stroke="#E6EFF8" strokeWidth="10" />
        <circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          stroke="url(#suma-level-gradient)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference - (shown / 100) * circumference}
          className="transition-[stroke-dashoffset] duration-1000 ease-out motion-reduce:transition-none"
        />
      </svg>
      <div className="flex flex-col items-center">{children}</div>
    </div>
  );
}
