export type MascotMood = "idle" | "thinking" | "done" | "error";

/**
 * SUMI, la mascota botellita de la IA de SUMA: una botella PET con volumen
 * (degradados, brillo lateral y sombra) que parpadea, saluda con el bracito
 * y cambia de expresión según el estado del análisis. SVG derivado de la
 * marca (azul ola + verde brote), sin deformar el logo oficial.
 */
export function AiMascot({
  mood = "idle",
  className,
}: {
  mood?: MascotMood;
  className?: string;
}) {
  const body =
    "M54 30 L66 30 L66 38 C74 42 84 48 86 60 C88 74 88 90 85 100 C83 108 76 112 60 112 C44 112 37 108 35 100 C32 90 32 74 34 60 C36 48 46 42 54 38 Z";

  return (
    <svg
      viewBox="0 0 120 120"
      className={className}
      style={{ filter: "drop-shadow(0 10px 14px rgba(27,59,95,0.25))" }}
      role="img"
      aria-label="SUMI, la botellita asistente de IA de SUMA"
    >
      <defs>
        <linearGradient id="sumi-bottle-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8FD0F2" />
          <stop offset="45%" stopColor="#3B9AD9" />
          <stop offset="100%" stopColor="#1E6CB8" />
        </linearGradient>
        <linearGradient id="sumi-cap-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#9BD35F" />
          <stop offset="100%" stopColor="#5E9420" />
        </linearGradient>
        <clipPath id="sumi-bottle-clip">
          <path d={body} />
        </clipPath>
      </defs>

      {/* Sombra y piecitos */}
      <ellipse cx="60" cy="113" rx="28" ry="5" fill="#1B3B5F" opacity="0.14" />
      <ellipse cx="42" cy="110" rx="9" ry="4" fill="#122E4D" />
      <ellipse cx="78" cy="110" rx="9" ry="4" fill="#122E4D" />

      {/* Brote detrás de la tapa */}
      <path d="M56 14C52 8 47 6 42 8.5" stroke="#4C7A0E" strokeWidth="2.6" strokeLinecap="round" fill="none" />
      <path d="M44 7C38 3 32.5 3.5 29.5 6.5 32 11.5 39.5 11.5 44 7Z" fill="#82BE37" />
      <path d="M58 12C62 5.5 68 4.5 72 7 70.5 12.5 63 14 58 12Z" fill="#B9C255" />

      {/* Brazos detrás del cuerpo */}
      <path d="M35 74C27 78 22.5 84 23.5 92" stroke="#2F7FC4" strokeWidth="7" strokeLinecap="round" fill="none" />
      <g className="suma-wave-arm">
        <path d="M85 72C93 66 97 58 96 49" stroke="#2F7FC4" strokeWidth="7" strokeLinecap="round" fill="none" />
        <circle cx="96" cy="47" r="5" fill="#2F7FC4" />
      </g>

      {/* Cuerpo de la botella con volumen */}
      <path d={body} fill="url(#sumi-bottle-grad)" />
      <g clipPath="url(#sumi-bottle-clip)">
        {/* Sombra derecha para dar profundidad */}
        <rect x="68" y="28" width="24" height="86" fill="#0F4C81" opacity="0.2" />
        {/* Brillo lateral */}
        <ellipse cx="44" cy="64" rx="7" ry="25" fill="#FFFFFF" opacity="0.5" transform="rotate(7 44 64)" />
        <circle cx="51" cy="47" r="3" fill="#FFFFFF" opacity="0.85" />
        {/* Etiqueta con la ola de la marca */}
        <rect x="30" y="79" width="60" height="20" fill="#FFFFFF" opacity="0.95" />
        <path
          d="M32 91C42 83 52 97 62 89C72 81 82 89 90 87"
          stroke="#257BC0"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />
        {/* Base gruesa de la botella */}
        <rect x="32" y="100" width="56" height="13" fill="#1E6CB8" opacity="0.35" />
      </g>

      {/* Anillos del cuello */}
      <rect x="52" y="27" width="16" height="5" rx="2.5" fill="#2F7FC4" />
      <rect x="53" y="33" width="14" height="4" rx="2" fill="#63AADD" />

      {/* Tapa verde con relieve */}
      <rect x="50" y="12" width="20" height="16" rx="5" fill="url(#sumi-cap-grad)" />
      <ellipse cx="60" cy="13" rx="10" ry="3" fill="#B5E072" />
      <path
        d="M55 16v9M60 15.5v10M65 16v9"
        stroke="#447A0E"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.55"
        fill="none"
      />

      {/* Cara */}
      <g className="suma-blink">
        <ellipse cx="49" cy="60" rx="4" ry="5.5" fill="#122E4D" />
        <ellipse cx="71" cy="60" rx="4" ry="5.5" fill="#122E4D" />
        <circle cx="50.4" cy="58" r="1.4" fill="#FFFFFF" />
        <circle cx="72.4" cy="58" r="1.4" fill="#FFFFFF" />
      </g>
      <circle cx="39" cy="69" r="4" fill="#FFB3C1" opacity="0.75" />
      <circle cx="81" cy="69" r="4" fill="#FFB3C1" opacity="0.75" />
      {mood === "done" ? (
        <path d="M53 68Q60 79 67 68Z" fill="#122E4D" />
      ) : mood === "thinking" ? (
        <circle cx="60" cy="71.5" r="2.8" fill="#122E4D" />
      ) : mood === "error" ? (
        <path d="M54 72Q57 68.5 60 72T66 72" stroke="#122E4D" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      ) : (
        <path d="M54 69Q60 76.5 66 69" stroke="#122E4D" strokeWidth="2.6" strokeLinecap="round" fill="none" />
      )}
    </svg>
  );
}
