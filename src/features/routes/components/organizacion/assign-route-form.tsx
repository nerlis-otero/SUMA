"use client";

import { useActionState } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { assignRouteAction } from "@/features/routes/actions";
import type { Collector } from "@/features/routes/queries";
import type { MapSpot } from "@/features/spots/queries";
import { initialActionResult } from "@/lib/action-result";

const selectClassName =
  "h-9 w-full min-w-0 rounded-xl border border-input bg-card px-3 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50 md:text-sm";

export function AssignRouteForm({
  offers,
  collectors,
  spots,
}: {
  offers: { id: string; label: string }[];
  collectors: Collector[];
  spots: Pick<MapSpot, "id" | "title">[];
}) {
  const [state, formAction, pending] = useActionState(assignRouteAction, initialActionResult);
  const canAssign = offers.length > 0 && collectors.length > 0;

  return (
    <form action={formAction} className="space-y-4">
      {(state.error || state.message) && (
        <Alert variant={state.error ? "destructive" : "default"}>
          <AlertDescription>{state.error ?? state.message}</AlertDescription>
        </Alert>
      )}
      <fieldset disabled={pending || !canAssign} className="grid min-w-0 gap-4 sm:grid-cols-2">
        <div className="min-w-0 space-y-2">
          <Label htmlFor="offer_id">Oferta</Label>
          <select id="offer_id" name="offer_id" defaultValue="" required className={selectClassName}>
            <option value="" disabled>{offers.length ? "Selecciona una oferta" : "No hay ofertas para asignar"}</option>
            {offers.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
          </select>
        </div>
        <div className="min-w-0 space-y-2">
          <Label htmlFor="collector_id">Reciclador</Label>
          <select
            id="collector_id"
            name="collector_id"
            defaultValue={collectors.length === 1 ? collectors[0].id : ""}
            required
            className={selectClassName}
          >
            <option value="" disabled>{collectors.length ? "Selecciona un reciclador" : "Aún no hay recicladores"}</option>
            {collectors.map((collector) => (
              <option key={collector.id} value={collector.id}>{collector.full_name}</option>
            ))}
          </select>
        </div>
        <div className="min-w-0 space-y-2 sm:col-span-2">
          <Label htmlFor="spot_id">Foco (opcional)</Label>
          <select id="spot_id" name="spot_id" defaultValue="" className={selectClassName}>
            <option value="">Sin foco</option>
            {spots.map((spot) => <option key={spot.id} value={spot.id}>{spot.title}</option>)}
          </select>
        </div>
        <div className="min-w-0 space-y-2 sm:col-span-2">
          <Label htmlFor="notes">Notas (opcional)</Label>
          <Textarea id="notes" name="notes" />
        </div>
      </fieldset>
      <Button
        type="submit"
        disabled={pending || !canAssign}
        className="rounded-full bg-[#257BC0] px-6 font-semibold text-white hover:bg-[#1E69A8]"
      >
        Asignar ruta →
      </Button>
    </form>
  );
}
