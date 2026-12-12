/**
 * Ilustraciones vectoriales de envases PET e íconos de detalle
 * para las tarjetas del panel de empresa (SUMA).
 */

export function PetBottleIllustration({
  presentation,
}: {
  presentation: string;
}) {
  const lower = presentation.toLowerCase();
  const isGreen = lower.includes("verde");
  const isAmber = lower.includes("ambar") || lower.includes("ámbar");
  const isCrushed = lower.includes("compact") || lower.includes("suelto");
  const isTray = lower.includes("lamina") || lower.includes("lámina") || lower.includes("aceite");

  const blobFill = isGreen ? "#E8F6D8" : isAmber ? "#FDF2DB" : "#E5F2FB";
  const bottleFill = isGreen ? "#D8F0BE" : isAmber ? "#F8DFB4" : "#CBE7FB";
  const bottleStroke = isGreen ? "#4B8619" : isAmber ? "#9C6514" : "#257BC0";
  const capFill = isGreen ? "#6FA926" : isAmber ? "#C7831B" : "#257BC0";

  return (
    <div className="relative grid size-16 shrink-0 place-items-center sm:size-24" aria-hidden="true">
      <svg viewBox="0 0 96 96" fill="none" className="size-16 sm:size-24">
        <path
          d="M18 44C18 23 33 12 52 14C71 16 83 31 80 51C77 71 61 84 41 81C21 78 18 65 18 44Z"
          fill={blobFill}
        />
        <g transform="translate(30 14) rotate(-8 18 34)">
          {/* Tapa */}
          <rect x="13" y="2" width="10" height="5" rx="1.8" fill={capFill} stroke="#1B3B5F" strokeWidth="1.6" />
          {/* Cuello */}
          <path d="M14 7H22L25 16H11L14 7Z" fill={bottleFill} stroke={bottleStroke} strokeWidth="1.7" strokeLinejoin="round" />
          {/* Cuerpo */}
          {isCrushed ? (
            <path
              d="M11 16C11 16 25 16 25 16L27 28L23 36L27 45L25 60C25 62.5 23 64 20.5 64H15.5C13 64 11 62.5 11 60L12 46L9 37L12 27L11 16Z"
              fill={bottleFill}
              stroke={bottleStroke}
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
          ) : (
            <rect
              x="9"
              y="16"
              width="18"
              height="48"
              rx="5"
              fill={bottleFill}
              stroke={bottleStroke}
              strokeWidth="1.8"
            />
          )}
          {/* Líneas de relieve */}
          <path d="M12 27H24M12 36H24M12 45H24" stroke={bottleStroke} strokeWidth="1.3" strokeOpacity="0.6" strokeLinecap="round" />
        </g>

        {/* Distintivo verde (hoja o triángulo de reciclaje) */}
        {isGreen || isTray ? (
          <g transform="translate(52 46)">
            <path
              d="M4 22C4 11 12 4 24 4C24 15 16 22 4 22Z"
              fill="#86C23B"
              stroke="#1B3B5F"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <path d="M4 22L16 10" stroke="#1B3B5F" strokeWidth="1.4" strokeLinecap="round" />
          </g>
        ) : (
          <g transform="translate(50 48)">
            <circle cx="13" cy="13" r="12" fill="#FFFFFF" fillOpacity="0.92" />
            <path
              d="M9 9L13 4L17 9M18 13L21 19H14M8 13L5 19H12"
              stroke="#72B125"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        )}
      </svg>
    </div>
  );
}

export function CardWaveBottom({ variant = "ocean" }: { variant?: "ocean" | "green" }) {
  return (
    <svg
      viewBox="0 0 400 32"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="pointer-events-none block h-6 w-full"
    >
      <path
        d="M0 18C90 2 190 30 295 14C340 7 372 10 400 16V32H0Z"
        fill={variant === "green" ? "#86C23B" : "#3B9AD9"}
        fillOpacity="0.28"
      />
      <path
        d="M0 24C110 10 220 32 325 18C358 14 382 18 400 22V32H0Z"
        fill={variant === "green" ? "#86C23B" : "#257BC0"}
        fillOpacity={variant === "green" ? "0.45" : "0.38"}
      />
    </svg>
  );
}
