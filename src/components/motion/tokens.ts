// Tiempos y curvas compartidos de la interfaz. Rutina < 300 ms; marketing hasta ~700 ms.
// Curvas tomadas de la guia de animacion (enter / move / expo out).

export const EASE_ENTER = [0.22, 1, 0.36, 1] as const;
export const EASE_MOVE = [0.25, 1, 0.5, 1] as const;
export const EASE_EXPO = [0.19, 1, 0.22, 1] as const;

export const DURATION = {
  fast: 0.16,
  base: 0.26,
  slow: 0.42,
  hero: 0.7,
} as const;

/** Escalonado entre hermanos: 40 ms, total bajo ~300 ms en listas cortas. */
export const STAGGER = 0.04;

/** Resorte para pills activas y elementos que se mueven de sitio. */
export const SPRING_SNAPPY = { type: "spring", stiffness: 520, damping: 40, mass: 0.9 } as const;
