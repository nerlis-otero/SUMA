import type { ReactNode } from "react";

import { CompanyShell } from "@/components/layout/CompanyShell";
import type { Profile } from "@/features/auth/queries";

export function AppShell({
  profile,
  children,
}: {
  profile: Profile;
  children: ReactNode;
}) {
  return <CompanyShell profile={profile}>{children}</CompanyShell>;
}
