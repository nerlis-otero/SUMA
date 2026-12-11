import type { ReactNode } from "react";

import { requireRole } from "@/features/auth/queries";

export default async function CompanyLayout({ children }: { children: ReactNode }) {
  await requireRole("empresa");

  return children;
}
