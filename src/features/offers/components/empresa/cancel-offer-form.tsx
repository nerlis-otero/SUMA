"use client";

import { useActionState } from "react";

import { ConfirmSubmit } from "@/components/feedback/ConfirmSubmit";
import { cancelOfferAction } from "@/features/offers/actions";
import { initialActionResult } from "@/lib/action-result";

export function CancelOfferForm({ offerId, summary }: { offerId: string; summary?: string }) {
  const [state, formAction, pending] = useActionState(
    cancelOfferAction,
    initialActionResult,
  );

  return (
    <form action={formAction} className="space-y-1">
      <input type="hidden" name="offer_id" value={offerId} />
      <ConfirmSubmit
        variant="outline"
        size="sm"
        className="rounded-full"
        pending={pending}
        pendingLabel="Cancelando…"
        title="¿Cancelar esta oferta?"
        description={`${summary ? `${summary}. ` : ""}Las organizaciones dejarán de verla y no se puede volver a publicar: tendrías que crear una nueva.`}
        cancelLabel="Mantener oferta"
        confirmLabel="Cancelar oferta"
      >
        Cancelar oferta
      </ConfirmSubmit>
      {state.error ? (
        <p role="alert" className="text-sm text-destructive">{state.error}</p>
      ) : null}
    </form>
  );
}
