import type { ReactNode } from "react";

import { requireRole } from "@/features/auth/queries";

export default async function SpotterLayout({ children }: { children: ReactNode }) {
  await requireRole("avistador");

  return children;
}
