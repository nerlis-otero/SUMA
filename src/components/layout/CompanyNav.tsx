"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

type NavItem = { href: string; label: string };

function NavIcon({ href }: { href: string }) {
  if (href.includes("/ofertas")) {
    return (
      <svg viewBox="0 0 20 20" fill="none" className="size-4 shrink-0" aria-hidden="true">
        <path
          d="M3.5 10.2V4.8C3.5 4.1 4.1 3.5 4.8 3.5H10.2L16.5 9.8L10.8 15.5L3.5 10.2Z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <circle cx="7" cy="7" r="1.1" fill="currentColor" />
      </svg>
    );
  }
  if (href.includes("/rutas")) {
    return (
      <svg viewBox="0 0 20 20" fill="none" className="size-4 shrink-0" aria-hidden="true">
        <circle cx="5.5" cy="14.5" r="2" stroke="currentColor" strokeWidth="1.6" />
        <circle cx="14.5" cy="5.5" r="2" stroke="currentColor" strokeWidth="1.6" />
        <path
          d="M7.5 14.5H10.5C12.2 14.5 13.5 13.2 13.5 11.5V10.5C13.5 8.8 12.2 7.5 10.5 7.5H9.5C7.8 7.5 6.5 6.2 6.5 4.5"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (href.includes("/entrega")) {
    return (
      <svg viewBox="0 0 20 20" fill="none" className="size-4 shrink-0" aria-hidden="true">
        <path
          d="M3.5 6.5L10 3L16.5 6.5V13.5L10 17L3.5 13.5V6.5Z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path d="M3.5 6.5L10 10L16.5 6.5M10 10V17" stroke="currentColor" strokeWidth="1.4" />
      </svg>
    );
  }
  if (href.includes("/puntos") || href.includes("/progreso")) {
    return (
      <svg viewBox="0 0 20 20" fill="none" className="size-4 shrink-0" aria-hidden="true">
        <path
          d="M6 4H14V8.2C14 10.6 12.2 12.5 10 12.5C7.8 12.5 6 10.6 6 8.2V4Z"
          stroke="currentColor"
          strokeWidth="1.6"
        />
        <path d="M6 5.5H3.8C3.8 7.8 4.8 9 6 9M14 5.5H16.2C16.2 7.8 15.2 9 14 9M10 12.5V16M7 16H13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (href.includes("/reportar")) {
    return (
      <svg viewBox="0 0 20 20" fill="none" className="size-4 shrink-0" aria-hidden="true">
        <path
          d="M3.5 6.8C3.5 5.8 4.3 5 5.3 5H7.2L8.3 3.5H11.7L12.8 5H14.7C15.7 5 16.5 5.8 16.5 6.8V14.2C16.5 15.2 15.7 16 14.7 16H5.3C4.3 16 3.5 15.2 3.5 14.2V6.8Z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <circle cx="10" cy="10.5" r="2.5" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    );
  }
  if (href.includes("/mis-reportes")) {
    return (
      <svg viewBox="0 0 20 20" fill="none" className="size-4 shrink-0" aria-hidden="true">
        <rect x="4" y="3.2" width="12" height="13.6" rx="2" stroke="currentColor" strokeWidth="1.6" />
        <path d="M7 7.5H13M7 10.5H13M7 13.5H10.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (href.includes("/recicladores")) {
    return (
      <svg viewBox="0 0 20 20" fill="none" className="size-4 shrink-0" aria-hidden="true">
        <circle cx="7.5" cy="7" r="2.5" stroke="currentColor" strokeWidth="1.6" />
        <path d="M3 15.5C3 13.1 5 11.3 7.5 11.3C10 11.3 12 13.1 12 15.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="13.5" cy="7.8" r="2" stroke="currentColor" strokeWidth="1.5" />
        <path d="M13 11.6C15.1 11.8 16.8 13.4 16.8 15.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (href.includes("/lotes")) {
    return (
      <svg viewBox="0 0 20 20" fill="none" className="size-4 shrink-0" aria-hidden="true">
        <path
          d="M10 17C10 17 15 12.6 15 8.2C15 5.3 12.8 3 10 3C7.2 3 5 5.3 5 8.2C5 12.6 10 17 10 17Z"
          stroke="currentColor"
          strokeWidth="1.6"
        />
        <circle cx="10" cy="8.2" r="1.8" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    );
  }
  if (href.includes("/mapa")) {
    return (
      <svg viewBox="0 0 20 20" fill="none" className="size-4 shrink-0" aria-hidden="true">
        <path
          d="M3.5 5.2L7.8 3.5L12.2 5.2L16.5 3.5V14.8L12.2 16.5L7.8 14.8L3.5 16.5V5.2Z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path d="M7.8 3.5V14.8M12.2 5.2V16.5" stroke="currentColor" strokeWidth="1.4" />
      </svg>
    );
  }
  if (href.includes("/perfil")) {
    return (
      <svg viewBox="0 0 20 20" fill="none" className="size-4 shrink-0" aria-hidden="true">
        <rect x="4" y="3" width="12" height="14" rx="2" stroke="currentColor" strokeWidth="1.6" />
        <path d="M7 7.5H13M7 10.5H13M7 13.5H10.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (href.includes("/pago")) {
    return (
      <svg viewBox="0 0 20 20" fill="none" className="size-4 shrink-0" aria-hidden="true">
        <path d="M4.5 15.5V10.5M10 15.5V6.5M15.5 15.5V4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 20 20" fill="none" className="size-4 shrink-0" aria-hidden="true">
      <path
        d="M10 3L15.5 5.2V9.8C15.5 13.3 13.1 16 10 17C6.9 16 4.5 13.3 4.5 9.8V5.2L10 3Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M7.5 10L9.2 11.7L12.8 8.2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function CompanyNav({
  items,
  variant = "sidebar",
}: {
  items: NavItem[];
  variant?: "sidebar" | "mobile";
}) {
  const pathname = usePathname();

  if (variant === "mobile") {
    return (
      <nav aria-label="Navegación principal" className="flex gap-2 overflow-x-auto py-2.5">
        {items.map(({ href, label }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors",
                active
                  ? "bg-[#E3F1FC] font-semibold text-[#257BC0]"
                  : "text-[#385778] hover:bg-[#F1F7FD] hover:text-[#1B3B5F]",
              )}
            >
              <NavIcon href={href} />
              {label}
            </Link>
          );
        })}
      </nav>
    );
  }

  return (
    <nav aria-label="Navegación principal" className="flex flex-col gap-1.5 px-3">
      {items.map(({ href, label }) => {
        const active = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all",
              active
                ? "bg-[#E3F1FC] font-semibold text-[#257BC0] shadow-2xs"
                : "text-[#385778] hover:bg-[#F3F9FE] hover:text-[#1B3B5F]",
            )}
          >
            <NavIcon href={href} />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
