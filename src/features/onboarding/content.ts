import type { UserRole } from "@/features/auth/roles";

export interface OnboardingStep {
  title: string;
  description: string;
  icon: React.ReactNode;
}

export interface OnboardingContent {
  title: string;
  subtitle: string;
  steps: OnboardingStep[];
}

export const ONBOARDING_CONTENT: Record<UserRole, OnboardingContent> = {
  avistador: {
    title: "¡Bienvenido, Avistador!",
    subtitle: "Tu rol es identificar y reportar lugares con residuos para que se recojan.",
    steps: [
      {
        title: "Explorar el Mapa",
        description: "Ve al mapa para ver los focos de residuos reportados en tu zona.",
        icon: "🗺️",
      },
      {
        title: "Reportar un Foco",
        description:
          "Encuentra un lugar con residuos, toma una foto, agrega la ubicación y descripción. Usa el botón Reportar.",
        icon: "📍",
      },
      {
        title: "Únete a una Organización",
        description:
          "Pasarás a ser reciclador. Solicita el código de invitación a una organización recicladora para trabajar juntos.",
        icon: "👥",
      },
      {
        title: "Gana Puntos",
        description:
          "Cada entrega aprobada te da puntos. Mira tu progreso en la sección Progreso.",
        icon: "⭐",
      },
    ],
  },
  reciclador: {
    title: "¡Bienvenido, Reciclador!",
    subtitle: "Tu rol es recoger residuos de las rutas asignadas y entregar el material.",
    steps: [
      {
        title: "Revisa tus Rutas",
        description:
          "Ve a Rutas para ver las entregas que tu organización te asignó. Cada ruta tiene un lugar y material específico.",
        icon: "🛣️",
      },
      {
        title: "Recoge el Material",
        description:
          "Dirígete al lugar, recoge el residuo y toma foto como evidencia. Pesa el material si puedes.",
        icon: "📦",
      },
      {
        title: "Envía tu Entrega",
        description:
          "Usa el botón Entregar, agrega el peso, tipo, estado del material y la foto. Confirma y envía.",
        icon: "✅",
      },
      {
        title: "Seguimiento y Puntos",
        description:
          "Ve tu progreso en Progreso y tus puntos en Puntos. Cada entrega aprobada suma puntos.",
        icon: "⭐",
      },
      {
        title: "Reporta Focos",
        description:
          "También puedes reportar nuevos focos en el Mapa si encuentras otro lugar con residuos.",
        icon: "📍",
      },
    ],
  },
  organizacion: {
    title: "¡Bienvenido, Organización!",
    subtitle:
      "Tu rol es gestionar recicladores, aceptar ofertas y organizar la recolección de residuos.",
    steps: [
      {
        title: "Visualiza las Ofertas",
        description:
          "Ve a Ofertas para ver las ofertas disponibles de empresas que necesitan residuos. Filtra por material y cantidad.",
        icon: "📋",
      },
      {
        title: "Acepta una Oferta",
        description:
          "Selecciona una oferta y acepta si tu organización puede cumplirla. Se mostrará como En Proceso.",
        icon: "🤝",
      },
      {
        title: "Asigna Rutas",
        description:
          "Ve a Rutas, asigna cada ruta a un reciclador de tu equipo con un foco específico o sin uno.",
        icon: "👤",
      },
      {
        title: "Revisa Entregas",
        description:
          "Ve a Entregas para ver lo que entregan tus recicladores. Revisa el peso, material y foto. Aprueba o rechaza.",
        icon: "🔍",
      },
      {
        title: "Envía el Lote",
        description:
          "Cuando tengas suficientes kg aprobados, ve a Lotes y envía el lote a la empresa con un código QR.",
        icon: "📦",
      },
      {
        title: "Gestiona tu Equipo",
        description:
          "Ve a Recicladores para agregar nuevos miembros con códigos de invitación. Genera nuevos códigos cuando sea necesario.",
        icon: "👥",
      },
    ],
  },
  empresa: {
    title: "¡Bienvenido, Empresa!",
    subtitle:
      "Tu rol es publicar ofertas de materiales residuales que necesitas y confirmar la recepción de lotes.",
    steps: [
      {
        title: "Crea una Oferta",
        description:
          "Ve a Ofertas, haz clic en Nueva. Especifica el material, estado, cantidad en kg, precio por kg y plazo.",
        icon: "📝",
      },
      {
        title: "Publica tu Oferta",
        description:
          "Las organizaciones verán tu oferta en el sistema. Espera a que alguna la acepte.",
        icon: "📢",
      },
      {
        title: "Monitorea el Progreso",
        description:
          "Ve el estado de tu oferta: Pendiente, En Proceso o Completada. Verifica cuántos kg se han aprobado.",
        icon: "📈",
      },
      {
        title: "Recibe el Lote",
        description:
          "Cuando la organización envíe el lote, recibirás un código QR. Confirma la recepción con el peso que recibiste.",
        icon: "📦",
      },
      {
        title: "Visualiza Trazabilidad",
        description:
          "Ve el historial completo del lote: quién lo recogió, dónde, cuándo. Incluye fotos y información de recicladores.",
        icon: "🔗",
      },
      {
        title: "Cancela si es Necesario",
        description:
          "Mientras la oferta esté Pendiente, puedes editarla o cancelarla. Una vez aceptada, seguirá su proceso.",
        icon: "❌",
      },
    ],
  },
};
