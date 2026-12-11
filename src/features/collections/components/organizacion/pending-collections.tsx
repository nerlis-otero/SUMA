"use client";

import { useActionState } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { reviewCollectionAction } from "@/features/collections/actions";
import type { Collection } from "@/features/collections/queries";
import { initialActionResult } from "@/lib/action-result";

import { CollectionCard } from "./collection-card";

export function PendingCollections({
  collections,
  shippedOfferIds,
}: {
  collections: Collection[];
  shippedOfferIds: string[];
}) {
  const [state, formAction, pending] = useActionState(reviewCollectionAction, initialActionResult);
  const shippedOffers = new Set(shippedOfferIds);

  return (
    <div className="space-y-3">
      {(state.error || state.message) && (
        <Alert variant={state.error ? "destructive" : "default"}>
          <AlertDescription>{state.error ?? state.message}</AlertDescription>
        </Alert>
      )}
      {collections.length === 0 && (
        <p className="text-sm text-muted-foreground">Aún no hay entregas pendientes.</p>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        {collections.map((collection) => (
          <CollectionCard key={collection.id} collection={collection}>
            {shippedOffers.has(collection.offer_id) ? (
              <p className="text-sm text-muted-foreground">El lote de esta oferta ya se envió.</p>
            ) : (
              <form action={formAction}>
                <input type="hidden" name="collection_id" value={collection.id} />
                <input type="hidden" name="approve" value="true" />
                <Button type="submit" disabled={pending}>Aprobar</Button>
              </form>
            )}
            <form action={formAction}>
              <input type="hidden" name="collection_id" value={collection.id} />
              <input type="hidden" name="approve" value="false" />
              <Button type="submit" variant="destructive" disabled={pending}>Rechazar</Button>
            </form>
          </CollectionCard>
        ))}
      </div>
    </div>
  );
}
