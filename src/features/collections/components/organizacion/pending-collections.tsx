"use client";

import { useActionState } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { selectClass } from "@/components/ui/select-class";
import { EmptyState } from "@/components/feedback/EmptyState";
import { reviewCollectionAction } from "@/features/collections/actions";
import type { Collection } from "@/features/collections/queries";
import type { MaterialType } from "@/features/offers/queries";
import { initialActionResult } from "@/lib/action-result";
import { MATERIAL_CONDITION_LABELS } from "@/lib/format";

import { CollectionCard } from "./collection-card";

const selectClassName = selectClass;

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
        <EmptyState
          title="Aún no hay entregas pendientes"
          description="Cuando un reciclador registre una entrega, podrás confirmarla aquí con su foto."
        />
      )}
      <div className="suma-stagger grid gap-5 md:grid-cols-2">
        {collections.map((collection) => (
          <CollectionCard key={collection.id} collection={collection} materials={materials}>
            <form action={formAction} className="space-y-3">
              <input type="hidden" name="collection_id" value={collection.id} />
              <input type="hidden" name="approve" value="true" />
              <div className="grid gap-2.5 rounded-2xl bg-[#F4FAFF] p-3 ring-1 ring-[#D5E6F5] sm:grid-cols-[7.5rem_minmax(0,1.6fr)_minmax(0,1fr)]">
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
                    className="bg-card"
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
              {/* Ambas acciones en una fila; Rechazar envia su propio formulario
                  (sin los campos de ajuste) mediante el atributo form. */}
              <div className="flex items-center gap-2">
                <Button
                  type="submit"
                  disabled={pending}
                  variant="cta"
                  className="flex-1 rounded-full sm:flex-none sm:px-7"
                >
                  Aprobar
                </Button>
                <Button
                  type="submit"
                  form={`reject_${collection.id}`}
                  variant="destructive"
                  disabled={pending}
                  className="flex-1 rounded-full sm:flex-none sm:px-5"
                >
                  Rechazar
                </Button>
              </div>
            </form>
            <form id={`reject_${collection.id}`} action={formAction} hidden>
              <input type="hidden" name="collection_id" value={collection.id} />
              <input type="hidden" name="approve" value="false" />
            </form>
          </CollectionCard>
        ))}
      </div>
    </div>
  );
}
