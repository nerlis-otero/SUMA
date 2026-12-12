"use client";

import { useActionState } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { reviewCollectionAction } from "@/features/collections/actions";
import type { Collection } from "@/features/collections/queries";
import type { MaterialType } from "@/features/offers/queries";
import { initialActionResult } from "@/lib/action-result";
import { MATERIAL_CONDITION_LABELS } from "@/lib/format";

import { CollectionCard } from "./collection-card";

const selectClassName =
  "h-9 w-full min-w-0 rounded-xl border border-input bg-card px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

export function PendingCollections({
  collections,
  materials,
}: {
  collections: Collection[];
  materials: MaterialType[];
}) {
  const [state, formAction, pending] = useActionState(reviewCollectionAction, initialActionResult);

  return (
    <div className="space-y-4">
      {(state.error || state.message) && (
        <Alert variant={state.error ? "destructive" : "default"} className="rounded-2xl bg-white">
          <AlertDescription>{state.error ?? state.message}</AlertDescription>
        </Alert>
      )}
      {collections.length === 0 && (
        <div className="rounded-3xl bg-white p-8 text-center shadow-[0_10px_30px_rgba(27,59,95,0.06)] ring-1 ring-[#D5E6F5]">
          <p className="text-sm text-[#4C6B8A]">Aún no hay entregas pendientes.</p>
        </div>
      )}
      <div className="grid gap-5 md:grid-cols-2">
        {collections.map((collection) => (
          <CollectionCard key={collection.id} collection={collection} materials={materials}>
            <form action={formAction} className="space-y-3">
              <input type="hidden" name="collection_id" value={collection.id} />
              <input type="hidden" name="approve" value="true" />
              <div className="grid gap-2.5 rounded-2xl bg-[#F4FAFF] p-3 ring-1 ring-[#D5E6F5] sm:grid-cols-3">
                <div className="space-y-1">
                  <Label htmlFor={`weight_${collection.id}`} className="text-xs">
                    Peso recibido (kg)
                  </Label>
                  <Input
                    id={`weight_${collection.id}`}
                    name="weight_kg"
                    type="number"
                    step="0.01"
                    min="0.01"
                    defaultValue={collection.weight_kg}
                    required
                    className="h-9 bg-card"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor={`material_${collection.id}`} className="text-xs">
                    Material
                  </Label>
                  <select
                    id={`material_${collection.id}`}
                    name="material_type_id"
                    defaultValue={String(collection.material_type_id)}
                    className={selectClassName}
                  >
                    {materials.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.category} · {m.presentation}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <Label htmlFor={`condition_${collection.id}`} className="text-xs">
                    Estado
                  </Label>
                  <select
                    id={`condition_${collection.id}`}
                    name="material_condition"
                    defaultValue={collection.material_condition}
                    className={selectClassName}
                  >
                    {Object.entries(MATERIAL_CONDITION_LABELS).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="submit"
                  disabled={pending}
                  className="rounded-full bg-gradient-to-r from-[#86C23B] to-[#6DA924] px-5 font-semibold text-white hover:brightness-105"
                >
                  Aprobar
                </Button>
              </div>
            </form>
            <form action={formAction}>
              <input type="hidden" name="collection_id" value={collection.id} />
              <input type="hidden" name="approve" value="false" />
              <Button type="submit" variant="destructive" disabled={pending} className="rounded-full px-5">
                Rechazar
              </Button>
            </form>
          </CollectionCard>
        ))}
      </div>
    </div>
  );
}
