// Reporte de un foco de residuos con foto y ubicacion (insert en spots). RPC: ninguna.

import { CardWaveBottom } from "@/components/brand/BottleIcons";
import { CompanyPageHeader } from "@/components/layout/CompanyPageHeader";
import { listMaterialTypes } from "@/features/offers/queries";
import { ReportSpotForm } from "@/features/spots/components/report-spot-form";

export default async function Page() {
  const materials = await listMaterialTypes();

  return (
    <main className="mx-auto max-w-3xl space-y-6">
      <CompanyPageHeader
        title="Reportar foco"
        subtitle="Tómale la foto al foco: SUMI, la IA de SUMA, te ayuda a identificar el material. Luego márcalo en el mapa."
      />
      <div className="overflow-hidden rounded-3xl bg-white shadow-[0_10px_30px_rgba(27,59,95,0.07)] ring-1 ring-[#D5E6F5]">
        <div className="p-6 pb-4">
          <ReportSpotForm materials={materials} />
        </div>
        <CardWaveBottom variant="green" />
      </div>
    </main>
  );
}
