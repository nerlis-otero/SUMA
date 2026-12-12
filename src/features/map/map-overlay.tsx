import type { ReactNode } from "react";

/** Vidrio oscuro de las tarjetas que flotan sobre el satelite. */
export const MAP_GLASS =
  "rounded-2xl border border-white/15 bg-[#0B2A44]/65 text-white shadow-[0_12px_32px_rgba(3,15,28,0.35)] backdrop-blur-md";

function LeafIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="size-7 shrink-0 text-[#7EC034] sm:size-8" aria-hidden="true">
      <path d="M5 19C5 11 11 5 19 5C19 13 13 19 5 19Z" fill="currentColor" opacity="0.9" />
      <path d="M5 19L13 11" stroke="#0B2A44" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

/** Tarjeta de titulo de la pantalla de mapa. */
export function MapTitleCard({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className={`${MAP_GLASS} pointer-events-auto flex w-full max-w-xl items-start gap-3 px-4 py-3 sm:px-5 sm:py-4`}>
      <LeafIcon />
      <div className="min-w-0 space-y-1">
        <h1 className="text-lg leading-tight font-extrabold tracking-tight sm:text-2xl">{title}</h1>
        {subtitle ? <p className="text-xs leading-snug text-white/80 sm:text-sm">{subtitle}</p> : null}
        {action ? <div className="pt-2">{action}</div> : null}
      </div>
    </div>
  );
}
