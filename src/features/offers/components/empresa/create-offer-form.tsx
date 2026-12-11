"use client";

import Link from "next/link";
import { useActionState, useState } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createOfferAction } from "@/features/offers/actions";
import type { MaterialType } from "@/features/offers/queries";
import { initialActionResult } from "@/lib/action-result";
import { formatCOP, MATERIAL_CONDITION_LABELS, todayInBogota } from "@/lib/format";

const selectClass =
  "h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm dark:bg-input/30";

export function CreateOfferForm({ materials }: { materials: MaterialType[] }) {
  const [state, formAction, pending] = useActionState(
    createOfferAction,
    initialActionResult,
  );
  const [materialId, setMaterialId] = useState("");
  const selected = materials.find((m) => String(m.id) === materialId);

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="material_type_id">Material</Label>
        <select
          id="material_type_id"
          name="material_type_id"
          required
          className={selectClass}
          value={materialId}
          onChange={(e) => setMaterialId(e.target.value)}
        >
          <option value="" disabled>
            Selecciona un material
          </option>
          {materials.map((m) => (
            <option key={m.id} value={m.id}>
              {m.category} - {m.presentation} (ref. {formatCOP(m.ref_price_cop_kg)}/kg)
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="material_condition">Estado del material</Label>
        <select
          id="material_condition"
          name="material_condition"
          required
          defaultValue=""
          className={selectClass}
        >
          <option value="" disabled>
            Selecciona el estado
          </option>
          {Object.entries(MATERIAL_CONDITION_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="quantity_kg">Cantidad (kg)</Label>
          <Input
            id="quantity_kg"
            name="quantity_kg"
            type="number"
            min="0"
            step="any"
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="price_per_kg">Precio por kg (COP)</Label>
          <Input
            id="price_per_kg"
            name="price_per_kg"
            type="number"
            min="0"
            step="any"
            required
          />
          {selected ? (
            <p className="text-sm text-muted-foreground">
              Precio de referencia: {formatCOP(selected.ref_price_cop_kg)}/kg
            </p>
          ) : null}
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="delivery_conditions">Condiciones de entrega</Label>
        <Textarea id="delivery_conditions" name="delivery_conditions" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="expires_at">Plazo</Label>
        <Input id="expires_at" name="expires_at" type="date" min={todayInBogota()} />
      </div>
      {state.error ? (
        <Alert variant="destructive">
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      ) : null}
      {state.ok && state.message ? (
        <Alert>
          <AlertDescription>
            {state.message}{" "}
            <Link href="/empresa/ofertas" className="underline">
              Ver mis ofertas
            </Link>
          </AlertDescription>
        </Alert>
      ) : null}
      <Button type="submit" disabled={pending}>
        {pending ? "Publicando..." : "Publicar oferta"}
      </Button>
    </form>
  );
}
