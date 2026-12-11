// Formulario de entrega: peso, tipo, estado, origen y foto. RPC: submit_collection.

import { CollectionForm } from "@/features/collections/components/reciclador/collection-form";
import { listMaterialTypes } from "@/features/offers/queries";
import { listMyRoutes } from "@/features/routes/queries";
import { formatDate } from "@/lib/format";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ route?: string | string[] }>;
}) {
  const [{ route }, routes] = await Promise.all([searchParams, listMyRoutes()]);
  const assignedRoutes = routes.filter(({ status }) => status === "asignada");
  const materialTypes = assignedRoutes.length > 0 ? await listMaterialTypes() : [];
  const requestedRouteId = typeof route === "string" ? route : undefined;
  const routeOptions = assignedRoutes.map(({ id, offer, spot, created_at }) => ({
    id,
    materialTypeId: offer.material_type_id,
    label: [spot?.title, offer.material.category, offer.material.presentation, formatDate(created_at)]
      .filter(Boolean).join(" · "),
  }));

  return (
    <main className="max-w-xl space-y-4">
      <h1 className="text-2xl font-semibold">Registrar entrega</h1>
      <CollectionForm
        key={requestedRouteId}
        routes={routeOptions}
        requestedRouteId={requestedRouteId}
        materialTypes={materialTypes}
      />
    </main>
  );
}
