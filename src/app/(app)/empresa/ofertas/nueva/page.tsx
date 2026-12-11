// Formulario para publicar una oferta de material. RPC: ninguna (insert bajo RLS).

import { CreateOfferForm } from "@/features/offers/components/empresa/create-offer-form";
import { listMaterialTypes } from "@/features/offers/queries";

export default async function Page() {
  const materials = await listMaterialTypes();

  return (
    <main className="max-w-xl space-y-4">
      <h1 className="text-2xl font-semibold">Nueva oferta</h1>
      <CreateOfferForm materials={materials} />
    </main>
  );
}
