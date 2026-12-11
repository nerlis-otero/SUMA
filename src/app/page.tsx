// Portada: presenta el reto y redirige a login o al panel del rol. RPC: ninguna.

import Link from "next/link";
import { redirect } from "next/navigation";

import { buttonVariants } from "@/components/ui/button";
import { getCurrentProfile } from "@/features/auth/queries";
import { homeForRole } from "@/features/auth/roles";

export default async function Page() {
  const profile = await getCurrentProfile();
  if (profile) {
    redirect(homeForRole(profile.role));
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-4 px-4 py-12">
      <h1 className="text-3xl font-semibold">Reciclo y gano</h1>
      <p className="text-muted-foreground">
        Conectamos a quienes recuperan plástico con la industria local para impulsar
        la economía circular en Cartagena.
      </p>
      <div className="flex flex-wrap gap-3">
        <Link href="/login" className={buttonVariants()}>
          Iniciar sesión
        </Link>
        <Link href="/registro" className={buttonVariants({ variant: "outline" })}>
          Registrarse
        </Link>
      </div>
    </main>
  );
}
