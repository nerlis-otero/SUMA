"use client";

import {
  motion,
  useAnimate,
  type AnimationPlaybackControls,
  type AnimationSequence,
} from "motion/react";
import { usePathname } from "next/navigation";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
  type RefObject,
} from "react";

import { SumaMark } from "@/components/brand/SumaLogo";
import {
  SUMA_MARK_PARTS,
  SUMA_MARK_VIEWBOX,
  type SumaMarkPart,
} from "@/components/brand/suma-mark-parts";
import { EASE_EXPO } from "@/components/motion/tokens";
import { cn } from "@/lib/utils";

/*
 * Intro de la portada: el icono SUMA se arma pieza por pieza en el centro de la
 * pantalla y vuela a su sitio (el emblema sobre la foto de Cartagena).
 *
 * Ritmo tomado por ingenieria inversa de saggioesg.com (Elementor): entradas de
 * recorrido completo (translate 100% + fundido), escalonadas con retrasos largos,
 * y una entrada con rebote (curva 0.215, 0.61, 0.355, 1 con sobrepaso -25/10/-5).
 * Aqui: la ola sube desde abajo meciendose, la botella cae desde arriba con
 * rebote, la ciudad entra con fadeInUp y la flecha gira hasta cerrar el ciclo.
 */

/** Segundo en que el logo armado vuela a su sitio; el resto del hero entra desde aqui. */
export const LOGO_INTRO_FLY_AT = 2.35;

/** Tempo del login: mismo armado, ~2.2x mas rapido, para no demorar el acceso. */
export const LOGO_INTRO_TEMPO_FAST = 2.2;

type Phase = "assemble" | "fly" | "done";

type LogoIntroState = {
  phase: Phase;
  /** La intro corre en esta carga (no en rutas excluidas ni con movimiento reducido). */
  active: boolean;
  /** Retraso extra (s) para las entradas del hero mientras corre la intro. */
  delay: number;
  targetRef: RefObject<HTMLSpanElement | null>;
};

const LogoIntroContext = createContext<LogoIntroState>({
  phase: "done",
  active: false,
  delay: 0,
  targetRef: { current: null },
});

export function useLogoIntroDelay() {
  return useContext(LogoIntroContext).delay;
}

const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/** En el servidor (y al hidratar) se asume movimiento, para que el HTML coincida. */
function usePrefersReducedMotion() {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_QUERY).matches,
    () => false,
  );
}

export function LogoIntroProvider({
  children,
  enabled = true,
  tempo = 1,
  ocean = true,
}: {
  children: ReactNode;
  /** Con false el proveedor no muestra intro y sus destinos aparecen ya armados. */
  enabled?: boolean;
  /** Multiplicador de velocidad de toda la intro (1 = ritmo de la portada). */
  tempo?: number;
  /** Mar que sube desde el borde inferior durante el armado. */
  ocean?: boolean;
}) {
  const reduce = usePrefersReducedMotion();
  const [phase, setPhase] = useState<Phase>("assemble");
  const targetRef = useRef<HTMLSpanElement>(null);
  const active = enabled && !reduce;
  const effectivePhase: Phase = active ? phase : "done";

  return (
    <LogoIntroContext.Provider
      value={{
        phase: effectivePhase,
        active,
        delay: active ? LOGO_INTRO_FLY_AT / tempo : 0,
        targetRef,
      }}
    >
      {children}
      {effectivePhase === "done" ? null : (
        <LogoIntroOverlay targetRef={targetRef} onPhase={setPhase} tempo={tempo} ocean={ocean} />
      )}
    </LogoIntroContext.Provider>
  );
}

/** Orden de pintado de las capas (de atras hacia adelante). */
const LAYERS: readonly SumaMarkPart[] = [
  "arrow",
  "skyline",
  "bottleBase",
  "bottleBody",
  "bottleCap",
  "waveLow",
  "waveCrest",
];

/** Punto de giro de cada capa, en % de la caja del icono. */
const ORIGINS: Record<SumaMarkPart, string> = {
  arrow: "51% 48%",
  skyline: "62% 62%",
  waveLow: "35% 78%",
  waveCrest: "18% 68%",
  bottleBase: "44% 46%",
  bottleBody: "44% 46%",
  bottleCap: "44% 46%",
};

// Curva del rebote de Elementor (bounceIn*) que usa la referencia.
const EASE_BOUNCE = [0.215, 0.61, 0.355, 1] as const;

function LogoIntroOverlay({
  targetRef,
  onPhase,
  tempo,
  ocean,
}: {
  targetRef: RefObject<HTMLSpanElement | null>;
  onPhase: (phase: Phase) => void;
  tempo: number;
  ocean: boolean;
}) {
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const assembly = useRef<AnimationPlaybackControls | null>(null);

  useEffect(() => {
    const root = scope.current;
    const part = (name: string) => {
      const node = root.querySelector<HTMLElement>(`[data-intro="${name}"]`);
      if (!node) throw new Error(`Falta la capa ${name} de la intro`);
      return node;
    };

    // La ola sube desde abajo meciendose (vaiven en x, giro e inclinacion que se amortiguan).
    const wave = (name: SumaMarkPart, at: number): AnimationSequence[number] => [
      part(name),
      {
        y: ["70%", "-5%", "2%", "0%"],
        x: ["-14%", "4%", "-1.5%", "0%"],
        rotate: [-9, 3, -1, 0],
        skewX: [12, -5, 1.5, 0],
        opacity: [0, 1, 1, 1],
      },
      { duration: 1.25, at, times: [0, 0.55, 0.8, 1], ease: "easeOut" },
    ];

    // La botella cae desde arriba y rebota (bounceInDown de la referencia).
    const drop = (name: SumaMarkPart, at: number): AnimationSequence[number] => [
      part(name),
      {
        y: ["-150%", "5%", "-2%", "0%"],
        rotate: [-22, 5, -2, 0],
        opacity: [0, 1, 1, 1],
      },
      { duration: 0.95, at, times: [0, 0.58, 0.8, 1], ease: EASE_BOUNCE },
    ];

    const oceanRise: AnimationSequence = ocean
      ? [[part("ocean"), { y: ["105%", "0%"] }, { duration: 1.1, at: 0, ease: EASE_EXPO }]]
      : [];

    const sequence: AnimationSequence = [
      ...oceanRise,
      wave("waveLow", 0.3),
      wave("waveCrest", 0.42),
      drop("bottleBase", 0.95),
      drop("bottleBody", 1.03),
      drop("bottleCap", 1.11),
      [
        part("skyline"),
        { y: ["28%", "0%"], opacity: [0, 1] },
        { duration: 0.8, at: 1.3, ease: EASE_EXPO },
      ],
      [
        part("arrow"),
        { rotate: [-160, 0], scale: [0.86, 1], opacity: [0, 1] },
        { duration: 1, at: 1.35, ease: EASE_EXPO },
      ],
    ];

    let cancelled = false;
    const controls = animate(sequence);
    controls.speed = tempo;
    assembly.current = controls;
    // El vuelo se acelera menos que el armado para que siga leyendose el recorrido.
    const flyScale = 1 / Math.min(tempo, 1.6);

    controls.then(async () => {
      if (cancelled) return;
      onPhase("fly");
      // Mientras el logo vuela ya se puede tocar la pagina de abajo.
      root.style.pointerEvents = "none";

      const logo = part("logo");
      const from = logo.getBoundingClientRect();
      const target = targetRef.current?.querySelector("img") ?? targetRef.current;
      const to = target?.getBoundingClientRect();
      const visible =
        to !== undefined && to.width > 0 && to.bottom > 0 && to.top < window.innerHeight;

      await Promise.all([
        visible
          ? animate(
              logo,
              {
                x: to.left - from.left,
                y: to.top - from.top,
                scale: to.width / from.width,
              },
              { duration: 0.95 * flyScale, ease: EASE_EXPO },
            )
          : // El emblema queda fuera de pantalla (movil): el logo se despide en su sitio.
            animate(logo, { opacity: 0, scale: 0.7 }, { duration: 0.5 * flyScale, ease: "easeIn" }),
        animate(part("backdrop"), { opacity: 0 }, { duration: 0.7 * flyScale, delay: 0.1 * flyScale, ease: "easeOut" }),
        ocean
          ? animate(part("ocean"), { y: "105%" }, { duration: 0.8 * flyScale, ease: [0.7, 0, 0.84, 0] })
          : Promise.resolve(),
      ]);

      if (!cancelled) onPhase("done");
    });

    return () => {
      cancelled = true;
      controls.stop();
    };
  }, [animate, scope, onPhase, targetRef, tempo, ocean]);

  // Un toque o Escape adelanta el armado y pasa directo al vuelo.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") assembly.current?.complete();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div
      ref={scope}
      data-suma-intro=""
      aria-hidden="true"
      className="fixed inset-0 z-50 overflow-hidden"
      onPointerDown={() => assembly.current?.complete()}
    >
      <div
        data-intro="backdrop"
        className="absolute inset-0 bg-gradient-to-b from-[#EDF6FD] via-[#F7FBFF] to-[#EDF6FD]"
      />

      {/* Mar que sube desde el borde inferior y del que emerge la ola del logo */}
      {ocean ? (
        <div
          data-intro="ocean"
          className="absolute inset-x-0 bottom-0 h-[30vh]"
          style={{ transform: "translateY(105%)" }}
        >
          <SwellStrip className="suma-swell-slow top-0" fill="#86C23B" opacity={0.3} />
          <SwellStrip className="suma-swell top-[6%]" fill="#3B9AD9" opacity={0.24} />
        </div>
      ) : null}

      <div className={cn("absolute inset-0 grid place-items-center", ocean && "pb-[10vh]")}>
        <div
          data-intro="logo"
          className="relative size-[min(62vw,300px)]"
          style={{ transformOrigin: "0 0" }}
        >
          {LAYERS.map((name) => (
            <div
              key={name}
              data-intro={name}
              className="absolute inset-0"
              style={{ opacity: 0, transformOrigin: ORIGINS[name] }}
            >
              <svg viewBox={SUMA_MARK_VIEWBOX} className="size-full">
                {SUMA_MARK_PARTS[name].map((path, index) => (
                  <path
                    key={`${name}-${index}`}
                    d={path.d}
                    fill={path.fill}
                    transform={path.transform}
                    fillRule="evenodd"
                  />
                ))}
              </svg>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Tira de oleaje de 200% de ancho con dos crestas identicas (bucle sin costura). */
function SwellStrip({
  className,
  fill,
  opacity,
}: {
  className: string;
  fill: string;
  opacity: number;
}) {
  const wave = (
    <svg viewBox="0 0 1440 200" preserveAspectRatio="none" className="h-full w-1/2">
      <path
        d="M0 60C240 10 480 10 720 60C960 110 1200 110 1440 60V200H0Z"
        fill={fill}
        fillOpacity={opacity}
      />
    </svg>
  );
  return (
    <div className={cn("absolute bottom-0 left-0 flex w-[200%]", className)}>
      {wave}
      {wave}
    </div>
  );
}

/**
 * Emblema circular sobre la foto: es el destino del vuelo. Su fondo blanco
 * aparece mientras el logo viaja y el icono real se muestra al aterrizar.
 */
export function HeroEmblem({
  className,
  markClassName,
}: {
  className?: string;
  markClassName?: string;
}) {
  const { phase, targetRef } = useContext(LogoIntroContext);

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0 }}
      animate={{ opacity: phase === "assemble" ? 0 : 1 }}
      transition={{ duration: 0.45, ease: EASE_EXPO }}
    >
      <span ref={targetRef} className={cn("block", phase !== "done" && "opacity-0")}>
        <SumaMark
          className={cn("block", markClassName)}
          animate={phase === "done" ? "float" : "none"}
        />
      </span>
    </motion.div>
  );
}

/**
 * Intro solo en las rutas indicadas. La ruta se fija al montar: si el layout
 * sigue montado y se navega entre sus paginas, la intro no se repite.
 */
export function RouteLogoIntro({
  paths,
  tempo,
  ocean,
  children,
}: {
  paths: readonly string[];
  tempo?: number;
  ocean?: boolean;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [enabled] = useState(() => paths.includes(pathname));
  return (
    <LogoIntroProvider enabled={enabled} tempo={tempo} ocean={ocean}>
      {children}
    </LogoIntroProvider>
  );
}

/** Fraccion del ancho del logo horizontal que ocupa el icono (viewBox 1285, icono 660). */
const ICON_SHARE = 660 / 1285;
const WORDMARK_CUT = `${((1 - ICON_SHARE) * 100).toFixed(2)}%`;

/**
 * Logo horizontal como destino del vuelo: el icono aterriza sobre su parte
 * izquierda y despues la palabra SUMA se descubre con un barrido.
 */
export function IntroHorizontalLogo({ className }: { className?: string }) {
  const { phase, active, targetRef } = useContext(LogoIntroContext);
  const shown = { opacity: 1, clipPath: "inset(0% 0% 0% 0%)" };
  const hidden = { opacity: 0, clipPath: `inset(0% ${WORDMARK_CUT} 0% 0%)` };

  return (
    <span className="relative inline-block transition-transform duration-300 hover:scale-[1.03] motion-reduce:transition-none motion-reduce:hover:scale-100">
      <motion.img
        src="/marca/suma-logo-horizontal.svg"
        alt="SUMA"
        width={1285}
        height={648}
        className={cn("block object-contain", className)}
        initial={active ? hidden : shown}
        animate={phase === "done" ? shown : hidden}
        transition={
          active
            ? { opacity: { duration: 0 }, clipPath: { duration: 0.8, ease: EASE_EXPO, delay: 0.05 } }
            : { duration: 0 }
        }
      />
      <span
        ref={targetRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0"
        style={{ width: `${ICON_SHARE * 100}%` }}
      />
    </span>
  );
}

/** Contenido que entra cuando el logo ya va hacia su sitio (sin intro, se muestra tal cual). */
export function AfterLogoIntro({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const { active, delay } = useContext(LogoIntroContext);
  if (!active) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: EASE_EXPO, delay: delay + 0.1 }}
    >
      {children}
    </motion.div>
  );
}
