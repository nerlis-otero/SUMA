// Reporte de un foco de residuos con foto y ubicacion (insert en spots). RPC: ninguna.

import { ReportSpotForm } from "@/features/spots/components/report-spot-form";
import { listMaterialTypes } from "@/features/offers/queries";

export default async function Page() {
  const materials = await listMaterialTypes();

  return (
    <main className="space-y-4">
      <h1 className="text-2xl font-semibold">Reportar foco</h1>
      <p className="text-sm text-muted-foreground">
        Marca en el mapa dónde hay residuos aprovechables y agrega una foto.
      </p>
      <ReportSpotForm materials={materials} />
    </main>
  );
}
