import type { ReactNode } from "react";

/** Encabezado estándar de las pantallas de empresa con hoja verde y subrayado curvo. */
export function CompanyPageHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="suma-rise flex flex-wrap items-center justify-between gap-4">
      <div className="space-y-1">
        <div className="flex items-center gap-2.5">
          <svg
            viewBox="0 0 28 28"
            fill="none"
            className="size-7 shrink-0"
            aria-hidden="true"
          >
            <path
              d="M6 21C6 12.5 12 6.5 21 6.5C21 15 15 21 6 21Z"
              fill="#86C23B"
            />
            <path
              d="M6 21C4 16.5 5 11.5 9 9C9 13 8.5 17 6 21Z"
              fill="#B2E26C"
            />
            <path
              d="M6 21L15 12"
              stroke="#1B3B5F"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              {title}
            </h1>
            <svg
              viewBox="0 0 180 10"
              fill="none"
              className="h-2 w-36"
              aria-hidden="true"
            >
              <path
                d="M2 7C48 2 118 2 178 7"
                stroke="#86C23B"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>
        {subtitle ? (
          <p className="text-sm text-muted-foreground">{subtitle}</p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
