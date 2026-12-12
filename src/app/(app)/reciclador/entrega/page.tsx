// Formulario de entrega: peso, tipo, estado, origen y foto. RPC: submit_collection.

import Link from "next/link";

import { CompanyPageHeader } from "@/components/layout/CompanyPageHeader";
import { buttonVariants } from "@/components/ui/button";
import { requireProfile } from "@/features/auth/queries";
import { CollectionForm } from "@/features/collections/components/reciclador/collection-form";
import { listMaterialTypes } from "@/features/offers/queries";
import { listDeliverableRoutes } from "@/features/routes/queries";
import { JoinOrganizationCard } from "@/features/spots/components/join-organization-card";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ route?: string | string[] }>;
}) {
  const [{ route }, assignedRoutes, profile] = await Promise.all([
    searchParams,
    listDeliverableRoutes(),
    requireProfile(),
  ]);
  const materialTypes = assignedRoutes.length > 0 ? await listMaterialTypes() : [];
  const requestedRouteId = typeof route === "string" ? route : undefined;
  const routeOptions = assignedRoutes.map(({ id, offer, spot, created_at }) => ({
    id,
    materialTypeId: offer.material_type_id,
    pricePerKg: Number(offer.price_per_kg),
    label: [spot?.title, offer.material.category, offer.material.presentation, formatDate(created_at)]
      .filter(Boolean).join(" · "),
  }));

  return (
    <main className="mx-auto max-w-2xl space-y-6">
      <CompanyPageHeader
        title="Registrar entrega"
        subtitle="Completa el peso, material, origen y evidencia fotográfica de tu recolección."
        action={
          <Link
            href="/reciclador/rutas"
            className={cn(buttonVariants({ variant: "outline" }), "rounded-full px-4")}
          >
            ← Mis rutas
          </Link>
        }
      />
      {profile.subrole === "individual" ? <JoinOrganizationCard /> : null}
      <CollectionForm
        key={requestedRouteId}
        routes={routeOptions}
        requestedRouteId={requestedRouteId}
        materialTypes={materialTypes}
      />
    </main>
  );
}
