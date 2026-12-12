import type { ReactNode } from "react";

import { SumaMark } from "@/components/brand/SumaLogo";
import { cn } from "@/lib/utils";

/** Estado vacio consistente para listas y paneles sin datos todavia. */
export function EmptyState({
  title,
  description,
  children,
  icon,
  className,
}: {
  title: string;
  description?: string;
  children?: ReactNode;
  icon?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "suma-rise flex flex-col items-center gap-3 rounded-3xl bg-white p-8 text-center shadow-[0_10px_30px_rgba(27,59,95,0.06)] ring-1 ring-border sm:p-10",
        className,
      )}
    >
      <div className="suma-pop grid size-16 place-items-center rounded-full bg-secondary [animation-delay:120ms]" aria-hidden="true">
        {icon ?? <SumaMark className="size-10" />}
      </div>
      <p className="text-base font-semibold text-foreground">{title}</p>
      {description ? <p className="max-w-md text-sm text-muted-foreground">{description}</p> : null}
      {children}
    </div>
  );
}
