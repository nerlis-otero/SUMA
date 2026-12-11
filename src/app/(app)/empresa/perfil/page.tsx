// Edicion del perfil propio mediante updateProfileAction. RPC: ninguna.

import { ProfileForm } from "@/features/auth/components/empresa/profile-form";
import { requireProfile } from "@/features/auth/queries";

export default async function Page() {
  const profile = await requireProfile();

  return (
    <main className="max-w-xl space-y-4">
      <h1 className="text-2xl font-semibold">Perfil de la empresa</h1>
      <ProfileForm
        fullName={profile.full_name}
        companyName={profile.company_name ?? ""}
        phone={profile.phone ?? ""}
      />
    </main>
  );
}
