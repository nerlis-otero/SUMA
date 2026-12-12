// Formulario para publicar una oferta de material. RPC: ninguna (insert bajo RLS).

import Link from "next/link";

import { CardWaveBottom } from "@/components/brand/BottleIcons";
import { CompanyPageHeader } from "@/components/layout/CompanyPageHeader";
import { buttonVariants } from "@/components/ui/button";
import { CreateOfferForm } from "@/features/offers/components/empresa/create-offer-form";
import { listMaterialTypes } from "@/features/offers/queries";
import { cn } from "@/lib/utils";

export default async function Page() {
  const materials = await listMaterialTypes();

  return (
    <main className="mx-auto max-w-2xl space-y-6">
      <CompanyPageHeader
        title="Nueva oferta"
        subtitle="Publica una oferta con material, peso y precio por kg para las organizaciones recicladoras."
        action={
          <Link
            href="/empresa/ofertas"
            className={cn(buttonVariants({ variant: "outline" }), "rounded-full px-4")}
          >
            ← Volver a ofertas
          </Link>
        }
      />

      <div className="overflow-hidden rounded-3xl bg-white shadow-[0_10px_30px_rgba(27,59,95,0.07)] ring-1 ring-[#D5E6F5]">
        <div className="p-6">
          <CreateOfferForm materials={materials} />
        </div>
        <CardWaveBottom variant="green" />
      </div>
    </main>
  );
}
