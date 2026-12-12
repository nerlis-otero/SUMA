import { cn } from "@/lib/utils";

type SumaTone = "color" | "white";

/**
 * Escala unica de logos por contexto (no inventar tamanos sueltos):
 * - header: barras superiores (landing, panel movil, impacto, lote)
 * - featured: login/registro y portadas grandes
 * - document: certificado y 404
 * El sidebar usa el logo vertical apilado (h-28) por ser su propio contexto.
 */
export const SUMA_LOGO_HEADER_CLASS = "h-10 w-auto min-[400px]:h-11 sm:h-12";
export const SUMA_LOGO_FEATURED_CLASS = "h-20 w-auto sm:h-24";
export const SUMA_LOGO_DOCUMENT_CLASS = "h-16 w-auto";

const MARK_SRC: Record<SumaTone, string> = {
  color: "/marca/suma-icono.svg",
  white: "/marca/suma-icono-blanco.svg",
};

const LOGO_SRC: Record<SumaTone, { horizontal: string; stacked: string }> = {
  color: {
    horizontal: "/marca/suma-logo-horizontal.svg",
    stacked: "/marca/suma-logo-principal.svg",
  },
  white: {
    horizontal: "/marca/suma-logo-horizontal-blanco.svg",
    stacked: "/marca/suma-logo-principal-blanco.svg",
  },
};

export type SumaAnimation = "pop" | "float" | "none";

/** Icono SUMA (solo el símbolo), maestro vectorial del kit de marca. */
export function SumaMark({
  className,
  tone = "color",
  animate = "pop",
}: {
  className?: string;
  tone?: SumaTone;
  animate?: SumaAnimation;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={MARK_SRC[tone]}
      alt=""
      width={660}
      height={648}
      className={cn(
        "size-10 shrink-0 object-contain",
        animate === "pop" && "suma-pop",
        animate === "float" && "suma-float",
        className,
      )}
    />
  );
}

/**
 * Logo completo de SUMA desde los SVG maestros del kit de marca
 * (public/marca/). `horizontal` para cabeceras, `stacked` para sidebar.
 */
export function SumaLogo({
  className,
  markClassName,
  showSubtitle = false,
  layout = "horizontal",
  tone = "color",
}: {
  className?: string;
  markClassName?: string;
  showSubtitle?: boolean;
  layout?: "horizontal" | "stacked";
  tone?: SumaTone;
}) {
  if (layout === "stacked") {
    return (
      <span
        className={cn(
          "inline-flex flex-col items-center gap-1.5 transition-transform duration-300 hover:scale-[1.03] motion-reduce:transition-none motion-reduce:hover:scale-100",
          className,
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={LOGO_SRC[tone].stacked}
          alt="SUMA"
          width={998}
          height={939}
          className={cn("suma-pop h-24 w-auto object-contain", markClassName)}
        />
        {showSubtitle ? (
          <span
            className={cn(
              "text-[11px] font-medium",
              tone === "white" ? "text-white/85" : "text-muted-foreground",
            )}
          >
            Reciclo y gano · Cartagena
          </span>
        ) : null}
      </span>
    );
  }

  return (
    <span
      className={cn(
        "inline-flex flex-col items-start gap-0.5 transition-transform duration-300 hover:scale-[1.03] motion-reduce:transition-none motion-reduce:hover:scale-100",
        className,
      )}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={LOGO_SRC[tone].horizontal}
        alt="SUMA"
        width={1285}
        height={648}
        className={cn("suma-pop h-10 w-auto object-contain", markClassName)}
      />
      {showSubtitle ? (
        <span
          className={cn(
            "text-[11px] font-medium",
            tone === "white" ? "text-white/85" : "text-muted-foreground",
          )}
        >
          Reciclo y gano · Cartagena
        </span>
      ) : null}
    </span>
  );
}
