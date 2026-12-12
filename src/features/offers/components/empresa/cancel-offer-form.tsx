"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { cancelOfferAction } from "@/features/offers/actions";
import { initialActionResult } from "@/lib/action-result";

export function CancelOfferForm({ offerId }: { offerId: string }) {
  const [state, formAction, pending] = useActionState(
    cancelOfferAction,
    initialActionResult,
  );

  return (
    <form action={formAction} className="space-y-1">
      <input type="hidden" name="offer_id" value={offerId} />
      <Button type="submit" variant="outline" size="sm" className="rounded-full" disabled={pending}>
        {pending ? "Cancelando…" : "Cancelar"}
      </Button>
      {state.error ? (
        <p className="text-sm text-destructive">{state.error}</p>
      ) : null}
    </form>
  );
}
