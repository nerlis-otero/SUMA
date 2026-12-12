"use client";

import { Button } from "@/components/ui/button";

/** Dispara el diálogo de impresión del navegador (guardar como PDF). */
export function PrintButton() {
  return (
    <Button type="button" variant="brand" className="rounded-full" onClick={() => window.print()}>
      Imprimir / guardar PDF
    </Button>
  );
}
