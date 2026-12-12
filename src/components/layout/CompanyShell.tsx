import Link from "next/link";
import type { ReactNode } from "react";

import { SumaLogo, SUMA_LOGO_HEADER_CLASS } from "@/components/brand/SumaLogo";
import { CompanyNav } from "@/components/layout/CompanyNav";
import { PageTransition } from "@/components/motion/PageTransition";
import { Button } from "@/components/ui/button";
import { signOut } from "@/features/auth/actions";
import type { Profile } from "@/features/auth/queries";
import { homeForRole, navForProfile, ROLE_LABELS, type UserRole } from "@/features/auth/roles";
import { cn } from "@/lib/utils";
import { OnboardingDialog } from "@/features/onboarding/OnboardingDialog";
import { OnboardingTrigger } from "@/features/onboarding/OnboardingTrigger";

const ROLE_BADGE_STYLES: Record<UserRole, string> = {
  empresa: "bg-[#EEF0F4] text-foreground",
  organizacion: "bg-[#EAF6DC] text-[#2A5B10]",
  reciclador: "bg-[#E3F1FC] text-primary",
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
  const initials = displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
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
      <div className="relative z-10 flex min-w-0 flex-1 flex-col max-md:pb-[calc(3.75rem+env(safe-area-inset-bottom))]">
        {/* Cabecera móvil */}
        <header className="sticky top-0 z-30 border-b border-[#D5E6F5] bg-white/95 px-4 backdrop-blur md:hidden">
          <div className="flex items-center justify-between gap-3 py-3">
            <Link href={homeForRole(profile.role)} className="shrink-0">
              <SumaLogo markClassName={SUMA_LOGO_HEADER_CLASS} />
            </Link>
            <div className="flex min-w-0 items-center gap-2">
              <OnboardingTrigger role={profile.role} />
              {profile.role === "empresa" ? (
                <Link
                  href="/empresa/perfil"
                  aria-label="Ver mi perfil"
                  title="Mi perfil"
                  className="grid size-10 shrink-0 place-items-center rounded-full bg-primary text-sm font-bold text-white shadow-sm transition-transform hover:scale-105 motion-reduce:transition-none"
                >
                  {initials}
                </Link>
              ) : (
                <span className={cn("max-w-36 truncate rounded-full px-2.5 py-0.5 text-xs font-semibold max-[359px]:hidden sm:max-w-none", roleBadgeClass)}>
                  {ROLE_LABELS[profile.role]}
                </span>
              )}
              <form action={signOut}>
                <Button type="submit" variant="outline" size="sm" className="rounded-full">
                  Salir
                </Button>
              </form>
            </div>
          </div>
        </header>
        <CompanyNav items={navItems} variant="mobile" />

        {/* Cabecera superior en escritorio */}
        <header className="hidden items-center justify-between gap-4 px-8 pt-5 pb-2 md:flex">
          <div className="w-24" aria-hidden="true" />
          <div className="flex items-center gap-2.5 rounded-full bg-white/95 py-1.5 pr-2 pl-4 shadow-[0_6px_22px_rgba(27,59,95,0.08)] ring-1 ring-[#D5E6F5]">
            <div className="text-right leading-tight">
              <div className="max-w-44 truncate text-sm font-semibold text-[#1B3B5F]">
                {displayName}
              </div>
              <span className={cn("inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold", roleBadgeClass)}>
                {ROLE_LABELS[profile.role]}
              </span>
            </div>
            {profile.role === "empresa" ? (
              <Link
                href="/empresa/perfil"
                aria-label="Ver mi perfil"
                title="Mi perfil"
                className="grid size-9 place-items-center rounded-full bg-primary text-xs font-bold text-white shadow-sm transition-transform hover:scale-105 motion-reduce:transition-none"
              >
                {initials}
              </Link>
            ) : (
              <span
                className="grid size-8 place-items-center rounded-full bg-[#F1F7FD] text-primary ring-1 ring-[#D5E6F5]"
                aria-hidden="true"
              >
                <svg viewBox="0 0 20 20" fill="none" className="size-4">
                  <circle cx="10" cy="6.5" r="3" stroke="currentColor" strokeWidth="1.6" />
                  <path d="M4.5 16.5C4.5 13.7 6.9 11.5 10 11.5C13.1 11.5 15.5 13.7 15.5 16.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                </svg>
              </span>
            )}
            <OnboardingTrigger role={profile.role} />
            <form action={signOut}>
              <Button type="submit" variant="outline" size="sm" className="rounded-full px-3">
                Salir
              </Button>
            </form>
          </div>
        </header>

        <div id="contenido" tabIndex={-1} className="mx-auto w-full max-w-6xl flex-1 px-4 py-5 outline-none md:px-8 md:py-6">
          <PageTransition>{children}</PageTransition>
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

        <OnboardingDialog role={profile.role} userId={profile.id} />
      </div>
    </div>
  );
}
