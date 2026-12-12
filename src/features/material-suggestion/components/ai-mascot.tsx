export type MascotMood = "idle" | "thinking" | "done" | "error";

/**
 * SUMI, la mascota de la IA de SUMA: una ola con brote verde que parpadea,
 * saluda con el brazo y cambia de expresión según el estado del análisis.
 * SVG propio derivado de la marca (azul ola + lima), sin deformar el logo.
 */
export function AiMascot({
  mood = "idle",
  className,
}: {
  mood?: MascotMood;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 120 120" className={className} role="img" aria-label="SUMI, asistente de IA de SUMA">
      <defs>
        <linearGradient id="sumi-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3B9AD9" />
          <stop offset="100%" stopColor="#257BC0" />
        </linearGradient>
      </defs>

      <ellipse cx="60" cy="113" rx="27" ry="5" fill="#1B3B5F" opacity="0.14" />

      {/* Brote superior */}
      <path d="M60 29C60 23 60 19 60 15" stroke="#4C7A0E" strokeWidth="3" strokeLinecap="round" fill="none" />
      <path d="M60 17C52 8 44 8 39 12.5 43 20.5 54 21.5 60 17Z" fill="#82BE37" />
      <path d="M60 15C66 6.5 74 5.5 79.5 9.5 76.5 17.5 66 19 60 15Z" fill="#B9C255" />

      {/* Brazo izquierdo */}
      <path d="M25 72C17 76 12.5 82 13.5 90" stroke="#257BC0" strokeWidth="7" strokeLinecap="round" fill="none" />

      {/* Cuerpo: ola SUMA */}
      <path
        d="M22 92C22 52 38 28 60 28C82 28 98 52 98 92C98 106 84 112 60 112C36 112 22 106 22 92Z"
        fill="url(#sumi-grad)"
      />
      <path
        d="M22 92C38 80 52 98 68 88C80 80 92 84 98 90V92C98 106 84 112 60 112C36 112 22 106 22 92Z"
        fill="#FFFFFF"
        opacity="0.92"
      />

      {/* Botella reciclada en la pancita */}
      <g>
        <rect x="57.4" y="82" width="5.2" height="4" rx="1.2" fill="#257BC0" />
        <path
          d="M57 86L54.5 90.5V101a3 3 0 0 0 3 3h5a3 3 0 0 0 3-3V90.5L63 86Z"
          fill="#DCEEFF"
          stroke="#257BC0"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path d="M55.5 94.5h9M55.5 98h9" stroke="#257BC0" strokeWidth="1.3" strokeLinecap="round" opacity="0.65" />
      </g>

      {/* Brazo derecho saludando */}
      <g className="suma-wave-arm">
        <path d="M96 70C104 64 108 56 107 47" stroke="#257BC0" strokeWidth="7" strokeLinecap="round" fill="none" />
      </g>

      {/* Cara */}
      <g className="suma-blink">
        <ellipse cx="47" cy="58" rx="4" ry="5.5" fill="#122E4D" />
        <ellipse cx="73" cy="58" rx="4" ry="5.5" fill="#122E4D" />
        <circle cx="48.4" cy="56" r="1.4" fill="#FFFFFF" />
        <circle cx="74.4" cy="56" r="1.4" fill="#FFFFFF" />
      </g>
      <circle cx="36" cy="67" r="4" fill="#FFB3C1" opacity="0.75" />
      <circle cx="84" cy="67" r="4" fill="#FFB3C1" opacity="0.75" />
      {mood === "done" ? (
        <path d="M51 66Q60 77 69 66Z" fill="#122E4D" />
      ) : mood === "thinking" ? (
        <circle cx="60" cy="69.5" r="2.8" fill="#122E4D" />
      ) : mood === "error" ? (
        <path d="M52 70Q56 66.5 60 70T68 70" stroke="#122E4D" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      ) : (
        <path d="M52 67Q60 74.5 68 67" stroke="#122E4D" strokeWidth="2.6" strokeLinecap="round" fill="none" />
      )}
    </svg>
  );
}
