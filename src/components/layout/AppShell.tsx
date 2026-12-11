import Link from "next/link";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { signOut } from "@/features/auth/actions";
import type { Profile } from "@/features/auth/queries";
import { homeForRole, NAV_BY_ROLE, ROLE_LABELS } from "@/features/auth/roles";

export function AppShell({
  profile,
  children,
}: {
  profile: Profile;
  children: ReactNode;
}) {
  return (
    <>
      <header className="border-b">
        <div className="mx-auto max-w-6xl px-4">
          <div className="flex flex-wrap items-center justify-between gap-3 py-3">
            <Link href={homeForRole(profile.role)} className="font-semibold">
              Reciclo y gano
            </Link>
            <div className="flex min-w-0 items-center gap-3">
              <div className="min-w-0 text-sm">
                <div className="break-words font-medium">{profile.full_name}</div>
                <div className="text-muted-foreground">
                  {ROLE_LABELS[profile.role]}
                </div>
              </div>
              <form action={signOut}>
                <Button type="submit" variant="outline">
                  Salir
                </Button>
              </form>
            </div>
          </div>
          <nav aria-label="Navegación principal" className="flex gap-4 overflow-x-auto px-1 py-2">
            {NAV_BY_ROLE[profile.role].map(({ href, label }) => (
              <Link key={href} href={href} className="shrink-0 text-sm hover:underline">
                {label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">{children}</div>
    </>
  );
}
