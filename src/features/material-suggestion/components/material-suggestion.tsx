"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import type { MaterialType } from "@/features/offers/queries";

import { classifyWaste, preloadWasteModel } from "../classify";
import { suggestMaterial } from "../mapping";

type Status =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "done"; message: string; applied: boolean }
  | { kind: "error" };

/**
 * Boton opcional que sugiere el material a partir de la foto. Corre un
 * modelo en el navegador; si falla, el formulario sigue igual.
 */
export function MaterialSuggestion({
  getPhoto,
  materials,
  onSuggest,
}: {
  getPhoto: () => File | undefined;
  materials: MaterialType[];
  onSuggest: (materialId: string) => void;
}) {
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  async function run() {
    const photo = getPhoto();
    if (!photo) return;
    setStatus({ kind: "loading" });
    try {
      const suggestion = suggestMaterial(await classifyWaste(photo), materials);
      if (suggestion.materialId) onSuggest(suggestion.materialId);
      setStatus({
        kind: "done",
        message: suggestion.message,
        applied: suggestion.materialId != null,
      });
    } catch (error) {
      console.error("Sugerencia con IA", error);
      setStatus({ kind: "error" });
    }
  }

  return (
    <div className="space-y-2 rounded-2xl border border-dashed border-[#B9D6EE] p-3">
      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={run}
          onPointerEnter={preloadWasteModel}
          onFocus={preloadWasteModel}
          disabled={status.kind === "loading"}
        >
          {status.kind === "loading" ? "Analizando… la primera vez tarda" : "Sugerir material con IA"}
        </Button>
        <p className="text-xs text-muted-foreground">
          Opcional. La foto se analiza en tu teléfono; la primera vez descarga unos 53 MB.
        </p>
      </div>
      <div aria-live="polite">
        {status.kind === "done" ? (
          <p className={status.applied ? "text-sm font-semibold text-success" : "text-sm text-foreground"}>
            {status.message}
          </p>
        ) : null}
        {status.kind === "error" ? (
          <p className="text-sm text-destructive">
            No se pudo analizar la foto. Elige el material a mano.
          </p>
        ) : null}
      </div>
    </div>
  );
}
