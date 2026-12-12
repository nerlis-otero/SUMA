"use client";

import { useActionState, useState } from "react";

import { ConfirmSubmit } from "@/components/feedback/ConfirmSubmit";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { confirmReceiptAction } from "@/features/shipments/actions";
import { initialActionResult } from "@/lib/action-result";
import { formatKg } from "@/lib/format";
import { useSubmitKeepingValues } from "@/lib/use-submit-keeping-values";

export function ConfirmReceiptForm({
  shipmentId,
  code,
  totalKg,
}: {
  shipmentId: string;
  code: string;
  totalKg: number;
}) {
  const [state, formAction, pending] = useActionState(
    confirmReceiptAction,
    initialActionResult,
  );
  const { onSubmit } = useSubmitKeepingValues(formAction);
  const [receivedKg, setReceivedKg] = useState("");
  const kg = Number(receivedKg) > 0 ? Number(receivedKg) : totalKg;

  return (
    <form action={formAction} onSubmit={onSubmit} className="space-y-2">
      <input type="hidden" name="shipment_id" value={shipmentId} />
      <div className="space-y-1">
        <Label htmlFor={`received_kg_${shipmentId}`}>Kg recibidos</Label>
        <Input
          id={`received_kg_${shipmentId}`}
          name="received_kg"
          type="number"
          inputMode="decimal"
          min="0.01"
          step="any"
          placeholder={String(totalKg)}
          value={receivedKg}
          onChange={(event) => setReceivedKg(event.target.value)}
          aria-describedby={`received_kg_hint_${shipmentId}`}
        />
        <p id={`received_kg_hint_${shipmentId}`} className="text-xs text-muted-foreground">
          Si lo dejas vacío se registran los {formatKg(totalKg)} enviados.
        </p>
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
      <ConfirmSubmit
        variant="brand"
        className="rounded-full"
        pending={pending}
        pendingLabel="Confirmando…"
        title={`¿Confirmar la recepción del lote ${code}?`}
        description={`Se registran ${formatKg(kg)} recibidos y la oferta queda completada. No se puede deshacer.`}
        confirmLabel="Confirmar recepción"
      >
        Confirmar recepción
      </ConfirmSubmit>
    </form>
  );
}
