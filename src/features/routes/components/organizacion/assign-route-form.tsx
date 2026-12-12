"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { selectClass } from "@/components/ui/select-class";
import { Textarea } from "@/components/ui/textarea";
import { assignRouteAction } from "@/features/routes/actions";
import type { Collector } from "@/features/routes/queries";
import type { MapSpot } from "@/features/spots/queries";
import { Spinner } from "@/components/feedback/Spinner";
import { initialActionResult } from "@/lib/action-result";
import { useSubmitKeepingValues } from "@/lib/use-submit-keeping-values";

const selectClassName = selectClass;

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
  const formRef = useRef<HTMLFormElement>(null);
  const { onSubmit } = useSubmitKeepingValues(formAction);

  // Tras asignar se limpia para la siguiente ruta; con error se conserva lo elegido.
  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={formAction} onSubmit={onSubmit} className="space-y-4">
      {(state.error || state.message) && (
        <Alert variant={state.error ? "destructive" : "default"}>
          <AlertDescription>{state.error ?? state.message}</AlertDescription>
        </Alert>
      )}
      {(!offers.length || !collectors.length) && (
        <Alert className="rounded-2xl border-[#D5E6F5] bg-[#F3F9FE]">
          <AlertDescription className="space-y-1 text-sm text-[#1B3B5F]">
            {!offers.length ? (
              <p>
                No hay ofertas en proceso para asignar.{" "}
                <Link href="/organizacion/ofertas" className="font-semibold text-[#257BC0] underline">
                  Acepta una oferta
                </Link>
              </p>
            ) : null}
            {!collectors.length ? (
              <p>
                Tu organización aún no tiene recicladores vinculados.{" "}
                <Link href="/organizacion/recicladores" className="font-semibold text-[#257BC0] underline">
                  Genera una invitación
                </Link>
              </p>
            ) : null}
          </AlertDescription>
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
        variant="brand"
        disabled={pending || !canAssign}
        className="w-full rounded-full sm:w-auto"
      >
        {pending ? (
          <>
            <Spinner /> Asignando…
          </>
        ) : (
          "Asignar ruta"
        )}
      </Button>
    </form>
  );
}
