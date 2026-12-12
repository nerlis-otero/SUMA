import { cn } from "@/lib/utils";

/**
 * Emblema circular de SUMA (ola del Caribe, botella recuperada,
 * silueta de Cartagena y flecha circular verde).
 */
export function SumaMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("size-10 shrink-0", className)}
      aria-hidden="true"
    >
      {/* Fondo suave circular */}
      <circle cx="40" cy="40" r="36" fill="#FFFFFF" />
      <circle cx="40" cy="40" r="33" fill="#EEF7FD" />

      {/* Flecha circular verde superior/derecha */}
      <path
        d="M17 31C21.5 19.5 32.5 12 45 12C59.5 12 70 23.5 70 38C70 46 66.5 53 60.5 58"
        stroke="#82BE37"
        strokeWidth="6.5"
        strokeLinecap="round"
      />
      <path
        d="M55 59.5L65.5 60.5L62.5 50"
        fill="#82BE37"
      />
      <path
        d="M14 24L22.5 28L19.5 36.5"
        fill="#82BE37"
      />

      {/* Botella plástica flotando en la ola */}
      <g transform="translate(27 21) rotate(28)">
        <rect x="4" y="0" width="5" height="3.5" rx="1" fill="#257BC0" />
        <rect x="2.5" y="4" width="8" height="17" rx="3" fill="#3B93D4" />
        <rect x="4" y="8" width="5" height="6" rx="1" fill="#CBE7FA" />
      </g>

      {/* Silueta verde de garita/muralla costera de Cartagena */}
      <path
        d="M36 53V45H43V40.5C43 38.5 44.5 37 46.5 37C48.5 37 50 38.5 50 40.5V45H58V53H36Z"
        fill="#96CF4D"
      />
      <circle cx="46.5" cy="35" r="1.5" fill="#96CF4D" />

      {/* Olas azules inferiores */}
      <path
        d="M12 45C17 39 26 40 33 47C41 55 52 56 64 50C60 61 50.5 68 39.5 68C25 68 13.5 58 12 45Z"
        fill="#257BC0"
      />
      <path
        d="M14 50C20 46 28 48 35 54C42 60 51 61 60 57C55.5 64 48 68 39.5 68C27.5 68 17.5 60.5 14 50Z"
        fill="#1B3B5F"
      />
    </svg>
  );
}

/** Logo completo de SUMA con emblema y tipografía de marca. */
export function SumaLogo({
  className,
  markClassName,
  showSubtitle = false,
}: {
  className?: string;
  markClassName?: string;
  showSubtitle?: boolean;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <SumaMark className={markClassName} />
      <span className="flex flex-col leading-none">
        <span className="text-xl font-extrabold tracking-tight text-[#257BC0]">
          SUMA
        </span>
        {showSubtitle ? (
          <span className="text-[11px] font-medium text-[#4C6B8A]">
            Reciclo y gano · Cartagena
          </span>
        ) : null}
      </span>
    </span>
  );
}
