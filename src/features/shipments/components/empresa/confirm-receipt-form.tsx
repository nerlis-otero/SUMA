"use client";

import { useActionState } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { confirmReceiptAction } from "@/features/shipments/actions";
import { initialActionResult } from "@/lib/action-result";
import { Spinner } from "@/components/feedback/Spinner";

export function ConfirmReceiptForm({ shipmentId }: { shipmentId: string }) {
  const [state, formAction, pending] = useActionState(
    confirmReceiptAction,
    initialActionResult,
  );

  return (
    <form action={formAction} className="space-y-2">
      <input type="hidden" name="shipment_id" value={shipmentId} />
      <div className="space-y-1">
        <Label htmlFor={`received_kg_${shipmentId}`}>Kg recibidos (opcional)</Label>
        <Input
          id={`received_kg_${shipmentId}`}
          name="received_kg"
          type="number"
          min="0"
          step="any"
        />
      </div>
      {state.error ? (
        <Alert variant="destructive">
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      ) : null}
      {state.ok && state.message ? (
        <Alert>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}
      <Button type="submit" variant="brand" className="rounded-full" disabled={pending}>
        {pending ? <><Spinner /> Confirmando…</> : "Confirmar recepción →"}
      </Button>
    </form>
  );
}
