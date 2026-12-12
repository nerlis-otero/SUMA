// Edicion del perfil propio mediante updateProfileAction. RPC: ninguna.

import { CardWaveBottom } from "@/components/brand/BottleIcons";
import { CompanyPageHeader } from "@/components/layout/CompanyPageHeader";
import { ProfileForm } from "@/features/auth/components/empresa/profile-form";
import { requireProfile } from "@/features/auth/queries";

export default async function Page() {
  const profile = await requireProfile();

  return (
    <main className="mx-auto max-w-xl space-y-6">
      <CompanyPageHeader
        title="Perfil de la empresa"
        subtitle="Información de tu cuenta visible en ofertas y certificados de trazabilidad."
      />
      <div className="overflow-hidden rounded-3xl bg-white shadow-[0_10px_30px_rgba(27,59,95,0.07)] ring-1 ring-[#D5E6F5]">
        <div className="p-6">
          <ProfileForm
            fullName={profile.full_name}
            companyName={profile.company_name ?? ""}
            phone={profile.phone ?? ""}
          />
        </div>
        <CardWaveBottom variant="ocean" />
      </div>
    </main>
  );
}
