// Registro por rol; el trigger handle_new_user crea el perfil. RPC: ninguna.
import { redirect } from "next/navigation";

import { CardWaveBottom } from "@/components/brand/BottleIcons";
import { getCurrentProfile } from "@/features/auth/queries";
import { homeForRole } from "@/features/auth/roles";
import { RegisterForm } from "@/features/auth/components/register-form";

export default async function Page() {
  const profile = await getCurrentProfile();
  if (profile) {
    redirect(homeForRole(profile.role));
  }
  return (
    <div className="suma-rise overflow-hidden rounded-3xl bg-white shadow-[0_14px_40px_rgba(27,59,95,0.08)] ring-1 ring-border">
      <div className="space-y-5 p-6 pb-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
            Crear cuenta
          </h1>
          <p className="text-sm text-muted-foreground">
            Elige tu rol y súmate a la economía circular del plástico en Cartagena.
          </p>
        </div>
        <RegisterForm />
      </div>
      <CardWaveBottom variant="green" />
    </div>
  );
}
