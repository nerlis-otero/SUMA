// Inicio de sesion con Supabase Auth. RPC: ninguna.
import { redirect } from "next/navigation";

import { CardWaveBottom } from "@/components/brand/BottleIcons";
import { getCurrentProfile } from "@/features/auth/queries";
import { homeForRole } from "@/features/auth/roles";
import { LoginForm } from "@/features/auth/components/login-form";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const { next } = await searchParams;
  const nextPath = typeof next === "string" ? next : undefined;

  // Ya autenticado con perfil: ir al panel. Sin perfil (sesion huerfana o
  // token que el servidor no puede refrescar) se muestra el formulario y
  // el usuario re-entra; nunca se rebota desde el proxy (evita bucles).
  const profile = await getCurrentProfile();
  if (profile) {
    redirect(homeForRole(profile.role));
  }

  return (
    <div className="suma-rise overflow-hidden rounded-3xl bg-white shadow-[0_14px_40px_rgba(27,59,95,0.08)] ring-1 ring-[#D5E6F5]">
      <div className="space-y-5 p-6 pb-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-extrabold tracking-tight text-[#1B3B5F]">
            Iniciar sesión
          </h1>
          <p className="text-sm text-[#4C6B8A]">
            Ingresa con tu cuenta para acceder a tu panel en SUMA.
          </p>
        </div>
        <LoginForm next={nextPath} />
      </div>
      <CardWaveBottom variant="ocean" />
    </div>
  );
}
