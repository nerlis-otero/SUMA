import type { ReactNode } from "react";

import { requireRole } from "@/features/auth/queries";

export default async function CollectorLayout({ children }: { children: ReactNode }) {
  await requireRole("reciclador");

  return children;
}
