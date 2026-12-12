"use client";

import Link from "next/link";
import { useActionState, useRef, useState } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createOfferAction } from "@/features/offers/actions";
import type { MaterialType } from "@/features/offers/queries";
import { initialActionResult, type ActionResult } from "@/lib/action-result";
import { formatCOP, MATERIAL_CONDITION_LABELS, todayInBogota } from "@/lib/format";

import { selectClass } from "@/components/ui/select-class";
import { Spinner } from "@/components/feedback/Spinner";
import { useSubmitKeepingValues } from "@/lib/use-submit-keeping-values";

export function CreateOfferForm({ materials }: { materials: MaterialType[] }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [materialId, setMaterialId] = useState("");
  const [quantity, setQuantity] = useState("");
  const [price, setPrice] = useState("");
  // Tras publicar se limpia el formulario para no duplicar la oferta;
  // si hubo un error, los valores se conservan.
  const [state, formAction, pending] = useActionState(
    async (prev: ActionResult, data: FormData) => {
      const result = await createOfferAction(prev, data);
      if (result.ok) {
        formRef.current?.reset();
        setMaterialId("");
        setQuantity("");
        setPrice("");
      }
      return result;
    },
    initialActionResult,
  );
  const { onSubmit } = useSubmitKeepingValues(formAction);
  const selected = materials.find((m) => String(m.id) === materialId);
  const total = Number(quantity) * Number(price);

  return (
    <form ref={formRef} action={formAction} onSubmit={onSubmit} className="space-y-4">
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
              {m.category} · {m.presentation} (ref. {formatCOP(m.ref_price_cop_kg)}/kg)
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
            inputMode="decimal"
            min="0.01"
            step="any"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="price_per_kg">Precio por kg (COP)</Label>
          <Input
            id="price_per_kg"
            name="price_per_kg"
            type="number"
            inputMode="numeric"
            min="1"
            step="1"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            required
          />
          {selected ? (
            <p className="text-sm text-muted-foreground">
              Referencia del mercado: {formatCOP(selected.ref_price_cop_kg)}/kg
              {selected.ref_min_cop_kg != null && selected.ref_max_cop_kg != null
                ? ` (rango ${formatCOP(selected.ref_min_cop_kg)} a ${formatCOP(selected.ref_max_cop_kg)})`
                : null}
            </p>
          ) : null}
        </div>
      </div>
      {total > 0 ? (
        <p className="text-sm font-semibold text-foreground" aria-live="polite">
          Valor total de la oferta: {formatCOP(total)}
        </p>
      ) : null}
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
      <Button type="submit" variant="brand" size="lg" className="w-full rounded-full sm:w-auto" disabled={pending}>
        {pending ? <><Spinner /> Publicando…</> : "Publicar oferta"}
      </Button>
    </form>
  );
}
