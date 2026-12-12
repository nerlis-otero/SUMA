import type { Database } from "@/types/database";

export type UserRole = Database["public"]["Enums"]["user_role"];

export const ROLE_LABELS: Record<UserRole, string> = {
  empresa: "Empresa",
  organizacion: "Organización recicladora",
  reciclador: "Reciclador",
  avistador: "Avistador",
};

const impactLink = { href: "/impacto", label: "Impacto" };

export const NAV_BY_ROLE: Record<UserRole, { href: string; label: string }[]> = {
  // Empresa: "Impacto" va primero en el menu como su dashboard de metricas
  // (sin ser la pantalla de aterrizaje: al entrar va a Ofertas, ver abajo) y
  // "Perfil" vive en el icono superior del header, no en el lateral.
  empresa: [
    impactLink,
    { href: "/empresa/ofertas", label: "Ofertas" },
    { href: "/empresa/lotes", label: "Lotes" },
    { href: "/empresa/mapa", label: "Mapa" },
    { href: "/empresa/pago", label: "Pago" },
  ],
  organizacion: [
    { href: "/organizacion/ofertas", label: "Ofertas" },
    { href: "/organizacion/rutas", label: "Rutas" },
    { href: "/organizacion/entregas", label: "Entregas" },
    { href: "/organizacion/lotes", label: "Lotes" },
    { href: "/organizacion/recicladores", label: "Recicladores" },
    impactLink,
  ],
  reciclador: [
    { href: "/reciclador/rutas", label: "Rutas" },
    { href: "/reciclador/entrega", label: "Entrega" },
    { href: "/reciclador/progreso", label: "Mi progreso" },
    { href: "/reciclador/reportar", label: "Reportar" },
    { href: "/reciclador/mapa", label: "Mapa" },
    impactLink,
  ],
  avistador: [
    { href: "/avistador/reportar", label: "Reportar" },
    { href: "/avistador/mis-reportes", label: "Mis reportes" },
    { href: "/avistador/mapa", label: "Mapa" },
    impactLink,
  ],
};

export function homeForRole(role: UserRole): string {
  // Empresa: tras el login aterriza en Ofertas (su tarea principal); el
  // tablero de impacto queda primero en el menu lateral como dashboard.
  if (role === "empresa") return "/empresa/ofertas";
  return NAV_BY_ROLE[role][0].href;
}

export function navForProfile(profile: { role: UserRole; subrole: string | null }) {
  void profile.subrole;
  return NAV_BY_ROLE[profile.role];
}
