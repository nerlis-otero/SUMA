import Image from "next/image";

import { cn } from "@/lib/utils";

/** Emblema circular oficial de SUMA. */
export function SumaMark({ className }: { className?: string }) {
  return (
    <Image
      src="/images/suma-mark.png"
      alt=""
      width={372}
      height={372}
      className={cn("size-10 shrink-0 object-contain", className)}
    />
  );
}

/** Logo completo de SUMA (horizontal para cabeceras o vertical apilado para sidebar). */
export function SumaLogo({
  className,
  markClassName,
  showSubtitle = false,
  layout = "horizontal",
}: {
  className?: string;
  markClassName?: string;
  showSubtitle?: boolean;
  layout?: "horizontal" | "stacked";
}) {
  if (layout === "stacked") {
    return (
      <span className={cn("inline-flex flex-col items-center gap-1", className)}>
        <Image
          src="/images/suma-logo.png"
          alt="SUMA"
          width={608}
          height={535}
          priority
          className={cn("h-20 w-auto object-contain", markClassName)}
        />
        {showSubtitle ? (
          <span className="text-[11px] font-medium text-[#4C6B8A]">
            Reciclo y gano · Cartagena
          </span>
        ) : null}
      </span>
    );
  }

  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <SumaMark className={markClassName} />
      <span className="flex flex-col leading-none">
        <span className="text-xl font-extrabold tracking-tight text-[#4D92CE]">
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
