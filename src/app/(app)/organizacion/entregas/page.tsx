// Revisión de entregas pendientes e historial de entregas revisadas.

import { CollectionCard } from "@/features/collections/components/organizacion/collection-card";
import { PendingCollections } from "@/features/collections/components/organizacion/pending-collections";
import { listOrgCollections } from "@/features/collections/queries";
import { listOrgShipments } from "@/features/shipments/queries";

export default async function Page() {
  const [pending, approved, rejected, shipments] = await Promise.all([
    listOrgCollections("pendiente"),
    listOrgCollections("aprobada"),
    listOrgCollections("rechazada"),
    listOrgShipments(),
  ]);
  const history = [...approved, ...rejected].sort(
    (first, second) => Date.parse(second.created_at) - Date.parse(first.created_at),
  );

  return (
    <main className="space-y-6">
      <h1 className="text-2xl font-semibold">Entregas</h1>
      <section aria-labelledby="pendientes" className="space-y-3">
        <h2 id="pendientes" className="text-lg font-semibold">Pendientes</h2>
        <PendingCollections
          collections={pending}
          shippedOfferIds={shipments.map((shipment) => shipment.offer_id)}
        />
      </section>
      <section aria-labelledby="historial" className="space-y-3">
        <h2 id="historial" className="text-lg font-semibold">Historial</h2>
        {history.length === 0 && (
          <p className="text-sm text-muted-foreground">Aún no hay entregas revisadas.</p>
        )}
        <div className="grid gap-3 sm:grid-cols-2">
          {history.map((collection) => <CollectionCard key={collection.id} collection={collection} />)}
        </div>
      </section>
    </main>
  );
}
