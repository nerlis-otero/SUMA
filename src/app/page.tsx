// Portada pública de SUMA (inspirada en el diseño base de Cartagena) y redirección por rol.

import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";

import {
  CollectorRoleIcon,
  CommunityRoleIcon,
  CompanyRoleIcon,
  HotelRoleIcon,
  StepCollectIcon,
  StepEarnIcon,
  StepRecycleIcon,
  StepRegisterIcon,
} from "@/components/brand/SumaIcons";
import { SumaLogo, SumaMark } from "@/components/brand/SumaLogo";
import { Reveal } from "@/components/motion/Reveal";
import { getCurrentProfile } from "@/features/auth/queries";
import { homeForRole } from "@/features/auth/roles";

const ROLES = [
  {
    title: "Recicladores",
    description: "Encuentra oportunidades de trabajo y recibe beneficios.",
    Icon: CollectorRoleIcon,
  },
  {
    title: "Comunidad Costera",
    description: "Cuida nuestras playas y canales.",
    Icon: CommunityRoleIcon,
  },
  {
    title: "Hoteles y Comercios",
    description: "Haz parte del cambio con prácticas sostenibles.",
    Icon: HotelRoleIcon,
  },
  {
    title: "Empresas Locales",
    description: "Convierte el plástico recuperado en nuevos productos.",
    Icon: CompanyRoleIcon,
  },
] as const;

const STEPS = [
  {
    step: "1. Recoge",
    description: "Recolecta plástico en playas, canales y zonas turísticas.",
    Icon: StepCollectIcon,
  },
  {
    step: "2. Registra",
    description: "Reporta el material en nuestra app.",
    Icon: StepRegisterIcon,
  },
  {
    step: "3. Recicla",
    description: "El plástico se transforma en insumo industrial.",
    Icon: StepRecycleIcon,
  },
  {
    step: "4. Gana",
    description: "Recibe recompensas y beneficios por tu labor.",
    Icon: StepEarnIcon,
  },
] as const;

const NAV_LINKS = [
  { href: "#inicio", label: "Inicio" },
  { href: "#como-funciona", label: "Cómo funciona" },
  { href: "#beneficios", label: "Beneficios" },
  { href: "#sobre-suma", label: "Sobre SUMA" },
  { href: "#contacto", label: "Contacto" },
] as const;

export default async function Page() {
  const profile = await getCurrentProfile();
  if (profile) {
    redirect(homeForRole(profile.role));
  }

  return (
    <div id="inicio" className="flex min-h-screen flex-col bg-gradient-to-b from-[#EDF6FD] via-[#F7FBFF] to-[#EDF6FD] text-[#1B3B5F]">
      {/* Barra de navegación flotante */}
      <header className="sticky top-0 z-30 px-4 pt-4">
        <div className="suma-fade mx-auto flex max-w-6xl items-center justify-between gap-2 rounded-full bg-white/95 px-3 py-2 shadow-[0_8px_30px_rgba(27,59,95,0.08)] ring-1 ring-[#D5E6F5] backdrop-blur sm:gap-4 sm:px-6 sm:py-2.5">
          <Link href="/" className="shrink-0">
            <SumaLogo markClassName="h-8 w-auto min-[400px]:h-9 sm:h-12" />
          </Link>

          <nav aria-label="Navegación principal" className="hidden items-center gap-6 md:flex">
            {NAV_LINKS.map((item, idx) => (
              <a
                key={item.href}
                href={item.href}
                className={
                  idx === 0
                    ? "relative py-1 text-sm font-semibold text-[#1B3B5F] after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-[#257BC0]"
                    : "py-1 text-sm font-medium text-[#3C5C7D] transition-colors hover:text-[#257BC0]"
                }
              >
                {item.label}
              </a>
            ))}
          </nav>

          <details className="group relative md:hidden">
            <summary
              aria-label="Abrir menú de navegación"
              className="inline-flex min-h-11 cursor-pointer list-none items-center gap-1.5 rounded-full px-3 text-sm font-semibold whitespace-nowrap text-[#1B3B5F] ring-1 ring-[#C8DEF1] transition-colors hover:bg-[#E5F2FB] sm:px-4 [&::-webkit-details-marker]:hidden"
            >
              Menú
              <span aria-hidden="true" className="transition-transform group-open:rotate-180">▾</span>
            </summary>
            <nav
              aria-label="Navegación móvil"
              className="absolute right-0 top-full z-40 mt-2 flex w-56 flex-col rounded-2xl bg-white p-2 shadow-[0_16px_40px_rgba(27,59,95,0.18)] ring-1 ring-[#D5E6F5]"
            >
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-medium text-[#385778] hover:bg-[#E5F2FB] hover:text-[#1B3B5F]"
                >
                  {item.label}
                </a>
              ))}
              <a
                href="/impacto"
                className="inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-medium text-[#385778] hover:bg-[#E5F2FB] hover:text-[#1B3B5F]"
              >
                Impacto
              </a>
            </nav>
          </details>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/login"
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-gradient-to-r from-success to-success-dark px-3 py-2 text-sm font-semibold whitespace-nowrap text-white shadow-sm transition-all hover:brightness-105 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#82BE37]/50 sm:px-5"
            >
              <svg
                viewBox="0 0 20 20"
                fill="none"
                className="hidden size-4 min-[400px]:block"
                aria-hidden="true"
              >
                <circle cx="10" cy="6.5" r="3" stroke="currentColor" strokeWidth="1.7" />
                <path
                  d="M4.5 16.5C4.5 13.7 6.9 11.5 10 11.5C13.1 11.5 15.5 13.7 15.5 16.5"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                />
              </svg>
              Iniciar sesión
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero con ola costera y fotografía de Cartagena */}
        <section className="relative overflow-hidden pt-8 pb-16 sm:pt-12 sm:pb-24">
          {/* Ondas suaves decorativas de fondo */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#DCEEFF]/70 to-transparent"
          />

          <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 lg:grid-cols-12 lg:gap-6">
            {/* Columna izquierda: mensaje y CTA */}
            <div className="suma-rise relative z-10 space-y-6 lg:col-span-6">
              <div className="relative inline-block">
                <h1 className="text-4xl font-extrabold tracking-tight text-[#1B3B5F] sm:text-5xl lg:text-[3.35rem] lg:leading-[1.08]">
                  Juntos por una{" "}
                  <span className="text-[#72B125]">Cartagena</span>{" "}
                  más limpia
                </h1>
                {/* Chispas de agua decorativas */}
                <svg
                  viewBox="0 0 40 40"
                  fill="none"
                  className="pointer-events-none absolute -top-4 -right-6 hidden size-9 text-[#257BC0] sm:block"
                  aria-hidden="true"
                >
                  <path
                    d="M8 22C11 16 14 11 17 7M16 26C22 23 28 21 34 20M14 33C19 34 24 35 28 36"
                    stroke="currentColor"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                  />
                </svg>
              </div>

              <p className="max-w-xl text-base leading-relaxed text-[#385778] sm:text-lg">
                SUMA conecta a recicladores, comunidad costera, hoteles y comercios
                con empresas locales para recuperar plástico de playas, canales y
                zonas turísticas y convertirlo en{" "}
                <strong className="font-semibold text-[#257BC0]">
                  insumo industrial trazable
                </strong>
                .
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/registro"
                  className="inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-success to-success-dark px-6 py-3 text-base font-semibold text-white shadow-[0_8px_22px_rgba(110,169,36,0.3)] transition-all hover:-translate-y-0.5 hover:brightness-105 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#82BE37]/50"
                >
                  <svg
                    viewBox="0 0 20 20"
                    fill="none"
                    className="size-5"
                    aria-hidden="true"
                  >
                    <path
                      d="M7.5 4.5L10 2L12.5 4.5M15 9L17.5 13.5H12.5M5 9L2.5 13.5H7.5M6.5 16H13.5"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  Únete a SUMA
                  <span aria-hidden="true">→</span>
                </Link>
                <a
                  href="#como-funciona"
                  className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-5 py-3 text-sm font-semibold text-[#1B3B5F] ring-1 ring-[#C8DEF1] transition-colors hover:bg-[#E5F2FB]"
                >
                  Ver cómo funciona
                </a>
              </div>
            </div>

            {/* Columna derecha: composición curva con foto de Cartagena y emblema SUMA */}
            <div className="suma-rise relative lg:col-span-6" style={{ animationDelay: "140ms" }}>
              <div className="relative mx-auto max-w-xl">
                {/* Fondo orgánico azul/verde detrás de la foto */}
                <div
                  aria-hidden="true"
                  className="absolute -inset-3 -z-10 rounded-[2.5rem] bg-gradient-to-br from-[#3B9AD9]/25 via-[#82BE37]/20 to-[#257BC0]/20 blur-md"
                />
                <div className="relative overflow-hidden rounded-[2rem] rounded-tl-[5.5rem] border-4 border-white bg-[#DCEEFF] shadow-[0_18px_45px_rgba(27,59,95,0.16)]">
                  <div className="relative aspect-[16/10] w-full">
                    <Image
                      src="/images/cartagena-hero.jpg"
                      alt="Muralla costera de Cartagena de Indias junto al mar Caribe"
                      fill
                      priority
                      sizes="(max-width: 1024px) 100vw, 560px"
                      className="object-cover"
                    />
                    {/* Ola verde/azul en la base de la foto */}
                    <svg
                      viewBox="0 0 600 90"
                      preserveAspectRatio="none"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-14 w-full sm:h-16"
                      aria-hidden="true"
                    >
                      <path
                        d="M0 55C140 15 280 75 430 42C510 24 560 32 600 48V90H0Z"
                        fill="#86C23B"
                        fillOpacity="0.85"
                      />
                      <path
                        d="M0 68C150 38 300 84 460 54C525 42 568 48 600 60V90H0Z"
                        fill="#257BC0"
                        fillOpacity="0.92"
                      />
                    </svg>
                  </div>
                </div>

                {/* Emblema circular flotante igual que en el mockup */}
                <div className="absolute -bottom-5 left-2 rounded-full bg-white p-2 shadow-[0_12px_28px_rgba(27,59,95,0.16)] ring-1 ring-[#D5E6F5] sm:-left-6 sm:bottom-6 sm:p-2.5">
                  <SumaMark className="size-16 sm:size-22" animate="float" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Tarjeta blanca horizontal de los 4 actores */}
        <section id="beneficios" className="relative z-20 mx-auto -mt-8 max-w-6xl px-4">
          <Reveal>
          <div className="rounded-3xl bg-white p-6 shadow-[0_14px_40px_rgba(27,59,95,0.08)] ring-1 ring-[#D5E6F5] sm:p-8">
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {ROLES.map(({ title, description, Icon }) => (
                <div
                  key={title}
                  className="flex items-start gap-3.5 rounded-2xl p-2 transition-colors hover:bg-[#F5FAFF]"
                >
                  <Icon className="size-14 shrink-0" />
                  <div className="space-y-1">
                    <h2 className="text-base font-bold text-[#1B3B5F]">{title}</h2>
                    <p className="text-sm leading-snug text-[#4C6B8A]">
                      {description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          </Reveal>
        </section>

        {/* Sección "¿Cómo funciona?" */}
        <section id="como-funciona" className="mx-auto max-w-6xl px-4 py-14 sm:py-16">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            {/* Texto introductorio izquierda */}
            <Reveal className="lg:col-span-4">
            <div className="space-y-4">
              <div className="inline-block">
                <h2 className="text-3xl font-extrabold tracking-tight text-[#1B3B5F]">
                  ¿Cómo funciona?
                </h2>
                <svg
                  viewBox="0 0 220 14"
                  fill="none"
                  className="mt-1 h-3 w-48"
                  aria-hidden="true"
                >
                  <path
                    d="M3 9C58 3 135 2 215 9"
                    stroke="#82BE37"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
              <p className="text-base leading-relaxed text-[#385778]">
                Es muy fácil. Conoce el ciclo de SUMA y sé parte de la solución.
              </p>
              <a
                href="#sobre-suma"
                className="inline-flex items-center gap-2 rounded-full border border-[#B8D4EC] bg-white px-5 py-2 text-sm font-semibold text-[#1B3B5F] shadow-xs transition-colors hover:bg-[#E5F2FB]"
              >
                Conoce más <span aria-hidden="true">&gt;</span>
              </a>
            </div>
            </Reveal>

            {/* 4 pasos conectados derecha */}
            <div className="grid gap-6 sm:grid-cols-2 lg:col-span-8 lg:grid-cols-4 lg:gap-4">
              {STEPS.map(({ step, description, Icon }, index) => (
                <Reveal key={step} delay={index * 120} className="h-full">
                <div className="relative flex h-full flex-col items-center text-center">
                  {/* Flecha conectora entre pasos en escritorio */}
                  {index < STEPS.length - 1 ? (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-7 -right-3 hidden text-lg font-bold text-[#7FA5C8] lg:block"
                    >
                      →
                    </span>
                  ) : null}
                  <div className="mb-3 rounded-full bg-white p-1.5 shadow-sm ring-1 ring-[#D5E6F5]">
                    <Icon className="size-16" />
                  </div>
                  <h3 className="text-base font-bold text-[#1B3B5F]">{step}</h3>
                  <p className="mt-1 text-sm leading-snug text-[#4C6B8A]">
                    {description}
                  </p>
                </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Bloque "Sobre SUMA": conecta la portada con la plataforma real */}
        <section id="sobre-suma" className="mx-auto max-w-6xl px-4 pb-14">
          <Reveal>
          <div className="rounded-3xl bg-white p-6 shadow-[0_10px_32px_rgba(27,59,95,0.06)] ring-1 ring-[#D5E6F5] sm:p-8">
            <div className="grid gap-6 md:grid-cols-3">
              <div className="space-y-1.5">
                <h3 className="text-base font-bold text-[#1B3B5F]">
                  Ofertas con precio claro
                </h3>
                <p className="text-sm text-[#4C6B8A]">
                  Las empresas transformadoras publican ofertas por tipo de PET, estado y valor por kg con referencia ACOPLÁSTICOS.
                </p>
              </div>
              <div className="space-y-1.5">
                <h3 className="text-base font-bold text-[#1B3B5F]">
                  Focos en playas y canales
                </h3>
                <p className="text-sm text-[#4C6B8A]">
                  Comunidad, hoteles y comercios reportan puntos con foto y ubicación para asignar rutas de recolección efectivas.
                </p>
              </div>
              <div className="space-y-1.5">
                <h3 className="text-base font-bold text-[#1B3B5F]">
                  Del foco a la industria
                </h3>
                <p className="text-sm text-[#4C6B8A]">
                  Cada lote consolidado genera un código QR verificable con entregas, pesos, fotos y origen en Cartagena.
                </p>
              </div>
            </div>
          </div>
          </Reveal>
        </section>
      </main>

      {/* Pie de página con ola azul */}
      <footer id="contacto" className="relative overflow-hidden bg-[#257BC0] text-white">
        <svg
          viewBox="0 0 1440 70"
          preserveAspectRatio="none"
          className="block h-10 w-full bg-[#EDF6FD] sm:h-12"
          aria-hidden="true"
        >
          <path
            d="M0 32C280 72 560 0 880 35C1120 60 1300 42 1440 18V70H0Z"
            fill="#82BE37"
            fillOpacity="0.45"
          />
          <path
            d="M0 44C320 12 640 72 980 36C1180 15 1330 32 1440 48V70H0Z"
            fill="#257BC0"
          />
        </svg>
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-6 text-sm">
          <div className="flex items-center gap-2.5">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="size-5 shrink-0 text-[#B4EA6E]"
              aria-hidden="true"
            >
              <path
                d="M5 19C5 11 11 5 19 5C19 13 13 19 5 19Z"
                fill="currentColor"
              />
              <path
                d="M5 19L13 11"
                stroke="#1B3B5F"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
            <p className="font-medium text-white/95">
              SUMA es más que reciclaje, es un compromiso con nuestro mar.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-white/90">
            <Link href="/login" className="hover:underline">
              Iniciar sesión
            </Link>
            <Link href="/registro" className="hover:underline">
              Registrarse
            </Link>
            <Link href="/impacto" className="hover:underline">
              Impacto
            </Link>
            <span className="inline-flex items-center gap-1.5 font-medium">
              <svg
                viewBox="0 0 20 20"
                fill="none"
                className="size-4"
                aria-hidden="true"
              >
                <path
                  d="M10 17.5C10 17.5 15.5 12.6 15.5 8.2C15.5 5.1 13 2.5 10 2.5C7 2.5 4.5 5.1 4.5 8.2C4.5 12.6 10 17.5 10 17.5Z"
                  stroke="currentColor"
                  strokeWidth="1.6"
                />
                <circle cx="10" cy="8.2" r="2" fill="currentColor" />
              </svg>
              Cartagena, Colombia
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
