import type { ReactNode } from "react";

import { AppShell } from "@/components/layout/AppShell";
import { requireProfile } from "@/features/auth/queries";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const profile = await requireProfile();

  return <AppShell profile={profile}>{children}</AppShell>;
}
