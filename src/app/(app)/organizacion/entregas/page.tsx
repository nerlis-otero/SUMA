// Revisión de entregas pendientes e historial de entregas revisadas.

import { EmptyState } from "@/components/feedback/EmptyState";
import { CompanyPageHeader } from "@/components/layout/CompanyPageHeader";
import { CollectionCard } from "@/features/collections/components/organizacion/collection-card";
import { PendingCollections } from "@/features/collections/components/organizacion/pending-collections";
import { listOrgCollections } from "@/features/collections/queries";
import { listMaterialTypes } from "@/features/offers/queries";
import { listOrgShipments } from "@/features/shipments/queries";

export default async function Page() {
  const [pending, approved, rejected, shipments, materials] = await Promise.all([
    listOrgCollections("pendiente"),
    listOrgCollections("aprobada"),
    listOrgCollections("rechazada"),
    listOrgShipments(),
    listMaterialTypes(),
  ]);
  const shippedOffers = new Set(shipments.map((shipment) => shipment.offer_id));
  const pendingOpen = pending.filter((collection) => !shippedOffers.has(collection.offer_id));
  const history = [...approved, ...rejected].sort(
    (first, second) => Date.parse(second.created_at) - Date.parse(first.created_at),
  );

  return (
    <main className="space-y-6">
      <CompanyPageHeader
        title="Entregas"
        subtitle="Confirma peso, material y estado recibido con su foto antes de aprobar cada entrega."
      />

      <section aria-labelledby="pendientes" className="space-y-4">
        <h2 id="pendientes" className="text-lg font-bold text-foreground">
          Pendientes
        </h2>
        <PendingCollections collections={pendingOpen} materials={materials} />
      </section>

      <section aria-labelledby="historial" className="space-y-4">
        <h2 id="historial" className="text-lg font-bold text-foreground">
          Historial
        </h2>
        {history.length === 0 ? (
          <EmptyState
            title="Aún no hay entregas revisadas"
            description="Las entregas que apruebes o rechaces quedarán en este historial con su peso confirmado."
          />
        ) : (
          <div className="suma-stagger grid gap-5 md:grid-cols-2">
            {history.map((collection) => (
              <CollectionCard key={collection.id} collection={collection} materials={materials} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
