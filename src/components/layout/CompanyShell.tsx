import Link from "next/link";
import type { ReactNode } from "react";

import { SumaLogo } from "@/components/brand/SumaLogo";
import { CompanyNav } from "@/components/layout/CompanyNav";
import { Button } from "@/components/ui/button";
import { signOut } from "@/features/auth/actions";
import type { Profile } from "@/features/auth/queries";
import { homeForRole, navForProfile, ROLE_LABELS, type UserRole } from "@/features/auth/roles";
import { cn } from "@/lib/utils";

const TAGLINES: Record<UserRole, string> = {
  empresa: "Reciclar hoy, un mar más limpio mañana",
  organizacion: "Juntos por una Cartagena más limpia",
  reciclador: "Cada kilo recuperado transforma nuestro mar",
  avistador: "Tu reporte protege nuestras playas y canales",
};

const ROLE_BADGE_STYLES: Record<UserRole, string> = {
  empresa: "bg-[#EAF6DC] text-[#2A5B10]",
  organizacion: "bg-[#EAF6DC] text-[#2A5B10]",
  reciclador: "bg-[#E3F1FC] text-[#257BC0]",
  avistador: "bg-[#E2F5F1] text-[#146C5F]",
};

export function CompanyShell({
  profile,
  children,
}: {
  profile: Profile;
  children: ReactNode;
}) {
  const navItems = navForProfile(profile);
  const displayName =
    profile.company_name?.trim() || profile.full_name || ROLE_LABELS[profile.role];
  const tagline = TAGLINES[profile.role];
  const roleBadgeClass = ROLE_BADGE_STYLES[profile.role];

  return (
    <div className="relative flex min-h-screen bg-gradient-to-b from-[#EAF4FD] via-[#F4FAFF] to-[#E2F0FB] text-[#1B3B5F]">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground"
      >
        Saltar al contenido
      </a>
      {/* Onda decorativa de fondo superior */}
      <svg
        viewBox="0 0 1440 220"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-0 h-44 w-full opacity-70"
      >
        <path
          d="M0 120C280 40 560 190 920 110C1160 55 1320 90 1440 130V0H0Z"
          fill="#FFFFFF"
          fillOpacity="0.65"
        />
      </svg>

      {/* Sidebar izquierdo en escritorio */}
      <aside className="relative z-20 hidden w-60 shrink-0 flex-col justify-between border-r border-[#D5E6F5] bg-white/95 shadow-[4px_0_24px_rgba(27,59,95,0.04)] backdrop-blur md:flex">
        <div className="space-y-6 py-6">
          <div className="flex justify-center px-4">
            <Link href={homeForRole(profile.role)} className="inline-flex flex-col items-center gap-1">
              <SumaLogo layout="stacked" markClassName="h-28 w-auto" />
            </Link>
          </div>
          <CompanyNav items={navItems} variant="sidebar" />
        </div>

        {/* Silueta costera sutil en la base del sidebar */}
        <div className="pointer-events-none relative pt-8" aria-hidden="true">
          <svg viewBox="0 0 240 90" fill="none" className="w-full">
            <path
              d="M20 74V46H38V34C38 28 43 24 49 24C55 24 60 28 60 34V46H78V38H96V74H20Z"
              fill="#DDF0C4"
            />
            <circle cx="49" cy="19" r="3" fill="#DDF0C4" />
            <path
              d="M0 64C45 48 95 78 150 58C185 45 215 55 240 66V90H0Z"
              fill="#86C23B"
              fillOpacity="0.65"
            />
            <path
              d="M0 72C55 58 110 85 170 68C200 60 222 65 240 74V90H0Z"
              fill="#257BC0"
              fillOpacity="0.9"
            />
          </svg>
        </div>
      </aside>

      {/* Columna principal */}
      <div className="relative z-10 flex min-w-0 flex-1 flex-col">
        {/* Cabecera móvil */}
        <header className="sticky top-0 z-30 border-b border-[#D5E6F5] bg-white/95 px-4 backdrop-blur md:hidden">
          <div className="flex items-center justify-between gap-3 py-3">
            <Link href={homeForRole(profile.role)} className="shrink-0">
              <SumaLogo markClassName="h-10 w-auto" />
            </Link>
            <div className="flex min-w-0 items-center gap-2">
              <span className={cn("max-w-36 truncate rounded-full px-2.5 py-0.5 text-xs font-semibold sm:max-w-none", roleBadgeClass)}>
                {ROLE_LABELS[profile.role]}
              </span>
              <form action={signOut}>
                <Button type="submit" variant="outline" size="sm" className="rounded-full">
                  Salir
                </Button>
              </form>
            </div>
          </div>
          <div className="border-t border-[#E6F0FA]">
            <CompanyNav items={navItems} variant="mobile" />
          </div>
        </header>

        {/* Cabecera superior en escritorio */}
        <header className="hidden items-center justify-between gap-4 px-8 pt-5 pb-2 md:flex">
          <div className="w-24" aria-hidden="true" />
          <p className="inline-flex items-center gap-2 text-sm font-medium italic text-[#385778]">
            <span>{tagline}</span>
            <svg viewBox="0 0 24 24" fill="none" className="size-4 text-[#3B9AD9]" aria-hidden="true">
              <path d="M5 14C8 10 11 7 15 4M9 18C13 15 17 13 21 12" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            </svg>
          </p>
          <div className="flex items-center gap-2.5 rounded-full bg-white/95 py-1.5 pr-2 pl-4 shadow-[0_6px_22px_rgba(27,59,95,0.08)] ring-1 ring-[#D5E6F5]">
            <div className="text-right leading-tight">
              <div className="max-w-44 truncate text-sm font-semibold text-[#1B3B5F]">
                {displayName}
              </div>
              <span className={cn("inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold", roleBadgeClass)}>
                {ROLE_LABELS[profile.role]}
              </span>
            </div>
            <span
              className="grid size-8 place-items-center rounded-full bg-[#F1F7FD] text-[#257BC0] ring-1 ring-[#D5E6F5]"
              aria-hidden="true"
            >
              <svg viewBox="0 0 20 20" fill="none" className="size-4">
                <circle cx="10" cy="6.5" r="3" stroke="currentColor" strokeWidth="1.6" />
                <path d="M4.5 16.5C4.5 13.7 6.9 11.5 10 11.5C13.1 11.5 15.5 13.7 15.5 16.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </span>
            <form action={signOut}>
              <Button type="submit" variant="outline" size="sm" className="rounded-full px-3">
                Salir
              </Button>
            </form>
          </div>
        </header>

        <div id="contenido" tabIndex={-1} className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 outline-none md:px-8">
          {children}
        </div>

        {/* Ola inferior sutil */}
        <div className="pointer-events-none relative mt-auto h-10 overflow-hidden" aria-hidden="true">
          <svg viewBox="0 0 1200 60" preserveAspectRatio="none" className="h-full w-full">
            <path
              d="M0 32C240 60 480 4 760 32C960 52 1090 36 1200 18V60H0Z"
              fill="#86C23B"
              fillOpacity="0.35"
            />
            <path
              d="M0 40C280 12 580 58 880 30C1040 15 1130 28 1200 42V60H0Z"
              fill="#257BC0"
              fillOpacity="0.75"
            />
          </svg>
        </div>
      </div>
    </div>
  );
}
