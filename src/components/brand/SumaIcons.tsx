/**
 * Iconografía vectorial limpia inspirada en la guía visual de SUMA
 * para roles y pasos del ciclo circular.
 */

export function CollectorRoleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <circle cx="32" cy="32" r="30" fill="#EEF7FD" />
      {/* Cabeza y gorra */}
      <path d="M21 20C21 14.5 25.5 11 31 11C36.5 11 40 14.5 40 20H21Z" fill="#7FB934" />
      <path d="M38 18H45C45 20 43 21 39 21H38V18Z" fill="#1B3B5F" />
      <circle cx="30.5" cy="24" r="6.5" fill="#F6D5B8" stroke="#1B3B5F" strokeWidth="2" />
      {/* Cuerpo */}
      <path
        d="M17 50C17 41.5 22.5 36 30.5 36C38.5 36 44 41.5 44 50"
        fill="#95CF4A"
        stroke="#1B3B5F"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Bolsa reciclaje */}
      <path
        d="M36 34C36 31.5 38 30 41.5 30C45 30 47 31.5 47 34L49 48C49 50 47.5 52 45 52H38C35.5 52 34 50 34 48L36 34Z"
        fill="#CBE6FA"
        stroke="#257BC0"
        strokeWidth="2"
      />
      <path d="M39 42L41.5 39L44 42M41.5 39V46" stroke="#257BC0" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function CommunityRoleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <circle cx="32" cy="32" r="30" fill="#EEF7FD" />
      {/* Persona izquierda */}
      <circle cx="20" cy="25" r="5" fill="#CBE6FA" stroke="#257BC0" strokeWidth="2" />
      <path d="M11 47C11 40 15 36 20 36C25 36 29 40 29 47" fill="#CBE6FA" stroke="#257BC0" strokeWidth="2" strokeLinecap="round" />
      {/* Persona derecha */}
      <circle cx="44" cy="25" r="5" fill="#CBE6FA" stroke="#257BC0" strokeWidth="2" />
      <path d="M35 47C35 40 39 36 44 36C49 36 53 40 53 47" fill="#CBE6FA" stroke="#257BC0" strokeWidth="2" strokeLinecap="round" />
      {/* Persona centro */}
      <circle cx="32" cy="21" r="6" fill="#E3F4CA" stroke="#1B3B5F" strokeWidth="2" />
      <path d="M21 50C21 41.5 25.5 36 32 36C38.5 36 43 41.5 43 50" fill="#95CF4A" stroke="#1B3B5F" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function HotelRoleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <circle cx="32" cy="32" r="30" fill="#EEF7FD" />
      {/* Edificio hotel */}
      <rect x="14" y="18" width="24" height="33" rx="3" fill="#CBE6FA" stroke="#257BC0" strokeWidth="2" />
      <rect x="20" y="13" width="12" height="5" rx="1.5" fill="#95CF4A" stroke="#1B3B5F" strokeWidth="1.8" />
      <rect x="19" y="24" width="4" height="4" rx="0.8" fill="#FFFFFF" stroke="#257BC0" strokeWidth="1.3" />
      <rect x="29" y="24" width="4" height="4" rx="0.8" fill="#FFFFFF" stroke="#257BC0" strokeWidth="1.3" />
      <rect x="19" y="32" width="4" height="4" rx="0.8" fill="#FFFFFF" stroke="#257BC0" strokeWidth="1.3" />
      <rect x="29" y="32" width="4" height="4" rx="0.8" fill="#FFFFFF" stroke="#257BC0" strokeWidth="1.3" />
      <rect x="23" y="42" width="6" height="9" rx="1" fill="#1B3B5F" />
      {/* Palmera costera */}
      <path d="M46 51V33" stroke="#1B3B5F" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M46 33C42 29 38 30 37 33M46 33C45 27 49 25 53 28M46 33C51 31 54 34 53 38" stroke="#7FB934" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export function CompanyRoleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <circle cx="32" cy="32" r="30" fill="#EEF7FD" />
      {/* Planta transformadora */}
      <path
        d="M13 50V30L25 24V30L37 24V30H49V50H13Z"
        fill="#CBE6FA"
        stroke="#257BC0"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <rect x="19" y="37" width="6" height="6" rx="1" fill="#FFFFFF" stroke="#257BC0" strokeWidth="1.5" />
      <rect x="30" y="37" width="6" height="6" rx="1" fill="#FFFFFF" stroke="#257BC0" strokeWidth="1.5" />
      {/* Hoja sostenible sobre la planta */}
      <path
        d="M42 15C48 15 52 19 52 25C46 25 42 21 42 15Z"
        fill="#95CF4A"
        stroke="#1B3B5F"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M42 26L48 20" stroke="#1B3B5F" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function StepCollectIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <circle cx="32" cy="32" r="28" fill="#E3F1FC" />
      <path d="M22 22H42L40 46C39.8 47.7 38.4 49 36.7 49H27.3C25.6 49 24.2 47.7 24 46L22 22Z" stroke="#257BC0" strokeWidth="2.4" fill="#FFFFFF" />
      <path d="M19 22H45" stroke="#1B3B5F" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M27 17H37V22H27V17Z" stroke="#1B3B5F" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M28 29V42M32 29V42M36 29V42" stroke="#257BC0" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function StepRegisterIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <circle cx="32" cy="32" r="28" fill="#E9F6D8" />
      <rect x="22" y="15" width="20" height="34" rx="4" fill="#95CF4A" stroke="#1B3B5F" strokeWidth="2.2" />
      <rect x="25" y="20" width="14" height="22" rx="1.5" fill="#E3F1FC" />
      <circle cx="32" cy="45.5" r="1.5" fill="#1B3B5F" />
      <path d="M28.5 31L31 33.5L36 28" stroke="#257BC0" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function StepRecycleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <circle cx="32" cy="32" r="28" fill="#E3F1FC" />
      <path
        d="M32 18L39 29H25L32 18Z"
        fill="#257BC0"
        opacity="0.15"
      />
      <path
        d="M27 24L32 17L37 24M39 28L44 37H35M25 28L20 37H29M24 41H40"
        stroke="#257BC0"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="32" r="4" fill="#95CF4A" />
    </svg>
  );
}

export function StepEarnIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <circle cx="32" cy="32" r="28" fill="#E9F6D8" />
      <path d="M22 19H42V28C42 33.5 37.5 38 32 38C26.5 38 22 33.5 22 28V19Z" fill="#B5E072" stroke="#1B3B5F" strokeWidth="2.2" />
      <path d="M22 22H17C17 27 19.5 30 22 30M42 22H47C47 27 44.5 30 42 30" stroke="#257BC0" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M32 38V45M25 46H39" stroke="#1B3B5F" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M32 23.5L33.4 26.3L36.5 26.8L34.2 29L34.8 32L32 30.5L29.2 32L29.8 29L27.5 26.8L30.6 26.3L32 23.5Z" fill="#FFFFFF" />
    </svg>
  );
}
