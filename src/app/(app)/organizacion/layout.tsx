import type { ReactNode } from "react";

import { requireRole } from "@/features/auth/queries";

export default async function OrganizationLayout({ children }: { children: ReactNode }) {
  await requireRole("organizacion");

  return children;
}
