import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { requireProfile } from "@/features/auth/queries";
import { homeForRole } from "@/features/auth/roles";
import { canManageOrg } from "@/features/routes/queries";

export default async function OrganizationLayout({ children }: { children: ReactNode }) {
  const profile = await requireProfile();
  if (!canManageOrg(profile)) {
    redirect(homeForRole(profile.role));
  }

  return children;
}
