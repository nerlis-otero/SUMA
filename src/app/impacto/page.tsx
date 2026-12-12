// Tablero de impacto agregado (vistas impact_stats y leaderboard). RPC: ninguna.
// Publico: sin sesion muestra las cifras agregadas (impact_stats se lee con la
// anon key) y oculta el ranking, que desde 0011 solo leen usuarios con sesion.
// Con sesion se dibuja dentro del panel del rol, sin salir de su navegacion.
import { headers } from "next/headers";
import Link from "next/link";

import { CardWaveBottom } from "@/components/brand/BottleIcons";
import { SumaLogo, SUMA_LOGO_HEADER_CLASS } from "@/components/brand/SumaLogo";
import { AppShell } from "@/components/layout/AppShell";
import { EmptyState } from "@/components/feedback/EmptyState";
import { CountUp } from "@/components/motion/CountUp";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getCurrentProfile } from "@/features/auth/queries";
import type { UserRole } from "@/features/auth/roles";
import { AiMascot } from "@/features/material-suggestion/components/ai-mascot";
import { getImpactStats, getLeaderboard, type LeaderboardEntry } from "@/features/rewards/queries";
import { formatKg } from "@/lib/format";
import { cn } from "@/lib/utils";

const HEADLINES: Record<UserRole, string> = {
  empresa: "Tu materia prima, con impacto verificable",
  organizacion: "Tu red está limpiando Cartagena",
  reciclador: "Tu esfuerzo ya es impacto real",
  avistador: "Tus reportes se convierten en playas limpias",
};

function StatGlyph({ kind }: { kind: "scale" | "coin" | "pin" | "users" | "badge" }) {
  const common = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className: "size-6",
    "aria-hidden": true,
  };
  switch (kind) {
    case "scale":
      return (
        <svg {...common}>
          <path d="M6 7.5h4.8L12 5.2l1.2 2.3H18l-1.8 6.5a2.4 2.4 0 0 1-2.3 1.8H10a2.4 2.4 0 0 1-2.3-1.8L6 7.5Z" />
          <path d="M4 20.5h16M8.5 11h7" />
        </svg>
      );
    case "coin":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M12 6.8v10.4M14.8 9.2c-.6-.8-1.6-1.2-2.8-1.2-1.7 0-2.9.9-2.9 2.1 0 2.8 5.9 1.6 5.9 4 0 1.2-1.3 2.1-3 2.1-1.3 0-2.4-.5-3-1.3" />
        </svg>
      );
    case "pin":
      return (
        <svg {...common}>
          <path d="M12 21C12 21 18 14.8 18 9.8 18 6.4 15.3 4 12 4S6 6.4 6 9.8C6 14.8 12 21 12 21Z" />
          <circle cx="12" cy="9.8" r="2.4" />
        </svg>
      );
    case "users":
      return (
        <svg {...common}>
          <circle cx="9" cy="8.2" r="3.2" />
          <path d="M3.5 19.5c.8-3 2.9-4.5 5.5-4.5s4.7 1.5 5.5 4.5" />
          <circle cx="17" cy="9.2" r="2.5" />
          <path d="M16.4 15.1c2.1.3 3.5 1.7 4.1 4.4" />
        </svg>
      );
    case "badge":
      return (
        <svg {...common}>
          <circle cx="12" cy="10" r="6" />
          <path d="M8.8 15.2 7.5 21l4.5-2.4L16.5 21l-1.3-5.8M9.4 10l1.9 1.9 3.3-3.6" />
        </svg>
      );
  }
}

function initials(name: string | null): string {
  return (name || "S")
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

const PODIUM_STYLE: Record<number, { block: string; avatar: string }> = {
  1: { block: "bg-gradient-to-b from-amber-400 to-amber-600", avatar: "bg-amber-100 text-amber-700 ring-amber-300" },
  2: { block: "bg-gradient-to-b from-slate-400 to-slate-500", avatar: "bg-slate-100 text-slate-600 ring-slate-300" },
  3: { block: "bg-gradient-to-b from-orange-400 to-orange-700", avatar: "bg-orange-100 text-orange-800 ring-orange-300" },
};

export default async function Page() {
  const [stats, profile] = await Promise.all([getImpactStats(), getCurrentProfile()]);
  const leaderboard = profile ? await getLeaderboard() : [];
  const top = leaderboard.slice(0, 10);
  const kgRecovered = stats.kg_recovered ?? 0;
  const copValue = stats.cop_paid ?? 0;
  const bottles = Math.round(kgRecovered * 40);
  const bottleText = new Intl.NumberFormat("es-CO").format(bottles);

  const myIndex = profile ? top.findIndex((r) => r.profile_id === profile.id) : -1;
  const myRank = myIndex >= 0 ? myIndex + 1 : null;
  const myKg = myIndex >= 0 ? (top[myIndex].kg ?? 0) : null;

  const headline = profile ? HEADLINES[profile.role] : "Cartagena, más limpia gracias a ustedes";
  const mapHref =
    profile?.role === "empresa"
      ? "/empresa/mapa"
      : profile?.role === "reciclador"
        ? "/reciclador/mapa"
        : profile?.role === "avistador"
          ? "/avistador/mapa"
          : profile?.role === "organizacion"
            ? "/organizacion/rutas"
            : null;

  const hdrs = await headers();
  const host = hdrs.get("x-forwarded-host") ?? hdrs.get("host") ?? "hackathon-econova.vercel.app";
  const proto =
    hdrs.get("x-forwarded-proto") ??
    (host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https");
  const waText = encodeURIComponent(
    `En SUMA ya recuperamos ${formatKg(kgRecovered)} de plástico de playas y canales de Cartagena (en peso, ≈ ${bottleText} botellas PET). Mira el impacto: ${proto}://${host}/impacto`,
  );

  const tiles = [
    {
      label: "Kg recuperados",
      icon: "scale" as const,
      tone: "bg-[#E3F1FC] text-primary",
      node: <CountUp value={kgRecovered} format="kg" />,
    },
    {
      label: "Valor en ofertas completadas",
      hint: "según precios publicados",
      icon: "coin" as const,
      tone: "bg-[#EAF6DC] text-success",
      node: <CountUp value={copValue} format="cop" />,
    },
    {
      label: "Focos limpiados",
      icon: "pin" as const,
      tone: "bg-[#EAF6DC] text-success",
      node: <CountUp value={stats.spots_cleaned ?? 0} />,
    },
    {
      label: "Recicladores y organizaciones",
      icon: "users" as const,
      tone: "bg-[#E3F1FC] text-primary",
      node: <CountUp value={stats.collectors ?? 0} />,
    },
    {
      label: "Ofertas completadas",
      icon: "badge" as const,
      tone: "bg-[#E3F1FC] text-primary",
      node: <CountUp value={stats.offers_completed ?? 0} />,
    },
  ];

  const podiumOrder: LeaderboardEntry[] =
    top.length >= 3
      ? [top[1], top[0], top[2]]
      : top.length === 2
        ? [top[1], top[0]]
        : top.slice(0, 1);
  const podiumHeight: Record<number, string> = { 1: "h-28", 2: "h-20", 3: "h-14" };
  const maxKg = top[0]?.kg ?? 0;

  const content = (
    <div className="flex flex-col gap-6">
        {/* Héroe de impacto */}
      <section className="suma-rise relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#1B3B5F] via-[#1E6CB8] to-[#3B9AD9] p-6 text-white shadow-[0_18px_45px_rgba(27,59,95,0.25)] sm:p-8">
        <div aria-hidden="true" className="pointer-events-none absolute -top-16 -right-10 size-56 rounded-full bg-white/10" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-4 -bottom-20 size-64 rounded-full bg-white/5" />
        <div className="relative flex flex-wrap items-center gap-6">
          <div className="min-w-0 flex-1 space-y-3">
            <p className="text-xs font-bold tracking-widest text-white/70 uppercase">
              Impacto en Cartagena
            </p>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{headline}</h1>
            <p className="text-4xl font-extrabold tracking-tight break-words sm:text-5xl">
              <CountUp value={kgRecovered} format="kg" />
            </p>
            <p className="max-w-xl text-sm leading-relaxed text-white/85 sm:text-base">
              de plástico recuperado de playas y canales. En peso equivale a ≈{" "}
              <strong className="font-bold">{bottleText} botellas PET de 600 ml</strong> que
              no llegaron al mar Caribe.
            </p>
            {myRank !== null && myKg !== null ? (
              <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1.5 text-sm font-semibold ring-1 ring-white/25">
                Vas #{myRank} en el ranking con {formatKg(myKg)} recuperados
              </p>
            ) : null}
            <div className="flex flex-wrap gap-2 pt-1">
              <a
                href={`https://wa.me/?text=${waText}`}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(buttonVariants({ variant: "secondary" }), "rounded-full bg-white font-bold text-[#1B3B5F] hover:bg-[#EAF6DC]")}
              >
                Compartir por WhatsApp
              </a>
              {mapHref ? (
                <Link
                  href={mapHref}
                  className={cn(buttonVariants({ variant: "outline" }), "rounded-full border-white/40 bg-transparent text-white hover:bg-white/10 hover:text-white")}
                >
                  {profile?.role === "organizacion" ? "Ver rutas" : "Ver mapa de focos"}
                </Link>
              ) : null}
            </div>
          </div>
          <div className="hidden shrink-0 sm:block" aria-hidden="true">
            <AiMascot mood="done" className="suma-float size-36 lg:size-44" />
          </div>
        </div>
      </section>

      {/* Cifras clave */}
      <section aria-label="Cifras principales" className="suma-stagger grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        {tiles.map((tile, idx) => (
          <article
            key={tile.label}
            style={{ animationDelay: `${idx * 70}ms` }}
            className="min-w-0 rounded-3xl bg-white p-4 shadow-[0_10px_28px_rgba(27,59,95,0.06)] ring-1 ring-[#D5E6F5]"
          >
            <span className={cn("grid size-11 place-items-center rounded-full", tile.tone)}>
              <StatGlyph kind={tile.icon} />
            </span>
            <p className="mt-2.5 text-xl font-extrabold break-words text-[#1B3B5F] sm:text-2xl">
              {tile.node}
            </p>
            <p className="mt-0.5 text-sm font-medium text-muted-foreground">{tile.label}</p>
            {tile.hint ? <p className="text-xs text-muted-foreground">{tile.hint}</p> : null}
          </article>
        ))}
      </section>

      {/* Ranking con podio */}
      <section aria-labelledby="ranking-heading" className="flex flex-col gap-3">
        <div>
          <h2 id="ranking-heading" className="text-lg font-bold text-[#1B3B5F]">
            Los que más recogen
          </h2>
          <p className="text-sm text-muted-foreground">
            Top 10 por kg aprobados. Cada kilo aprobado suma al ranking.
          </p>
        </div>

        {!profile ? (
          <EmptyState
            title="Inicia sesión para ver el ranking"
            description="Los nombres de quienes más recogen solo se muestran a personas registradas en SUMA."
          >
            <div className="flex flex-wrap justify-center gap-2">
              <Link href="/login?next=/impacto" className={cn(buttonVariants({ variant: "brand" }), "rounded-full")}>
                Iniciar sesión
              </Link>
              <Link href="/registro" className={cn(buttonVariants({ variant: "outline" }), "rounded-full")}>
                Crear cuenta
              </Link>
            </div>
          </EmptyState>
        ) : top.length === 0 ? (
          <EmptyState
            title="Aún no hay recicladores en el ranking"
            description="Cuando las entregas se aprueben, los nombres aparecerán aquí con sus kg recuperados."
          />
        ) : (
          <Card className="overflow-hidden pb-0">
            <CardContent className="space-y-6 pt-2">
              {podiumOrder.length > 0 ? (
                <div
                  className={cn(
                    "mx-auto grid w-full items-end gap-3",
                    podiumOrder.length === 3 ? "max-w-xl grid-cols-3" : podiumOrder.length === 2 ? "max-w-md grid-cols-2" : "max-w-xs grid-cols-1",
                  )}
                >
                  {podiumOrder.map((entry) => {
                    const rank = top.indexOf(entry) + 1;
                    const style = PODIUM_STYLE[rank];
                    const isMe = profile?.id === entry.profile_id;
                    // El podio sube de tercero a primero para cerrar en el ganador.
                    const riseDelay = { 1: 360, 2: 180, 3: 0 }[rank] ?? 0;
                    return (
                      <div key={entry.profile_id ?? rank} className="flex flex-col items-center gap-1.5">
                        {rank === 1 ? (
                          <svg viewBox="0 0 24 24" fill="currentColor" className="suma-float size-7 text-amber-500" aria-hidden="true">
                            <path d="M7 4h10v5.5A5 5 0 0 1 7 9.5V4Z" />
                            <path d="M7 6H4.5a2.5 2.5 0 0 0 2.6 2.5M17 6h2.5a2.5 2.5 0 0 1-2.6 2.5M12 14.5V18M8.5 21h7" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" />
                          </svg>
                        ) : null}
                        <span
                          style={{ animationDelay: `${riseDelay + 380}ms` }}
                          className={cn(
                            "suma-pop grid place-items-center rounded-full font-extrabold ring-2",
                            rank === 1 ? "size-16 text-xl" : "size-12 text-base",
                            style?.avatar,
                            rank === 1 && "scale-110 bg-gradient-to-br from-amber-400 to-amber-600 text-white shadow-lg ring-amber-300",
                            isMe && "ring-primary",
                          )}
                        >
                          {initials(entry.full_name)}
                        </span>
                        <p className="w-full truncate text-center text-sm font-bold text-[#1B3B5F]">
                          {(entry.full_name ?? "Sin nombre").split(/\s+/)[0]}
                          {isMe ? <span className="text-primary"> (Tú)</span> : null}
                        </p>
                        <p className="text-xs font-semibold text-muted-foreground">
                          <CountUp value={entry.kg ?? 0} format="kg" />
                        </p>
                        <div
                          style={{ animationDelay: `${riseDelay}ms` }}
                          className={cn(
                            "suma-grow-y relative flex w-full items-start justify-center overflow-hidden rounded-t-2xl pt-2 text-xl font-extrabold text-white",
                            podiumHeight[rank],
                            style?.block,
                          )}
                        >
                          <span
                            aria-hidden="true"
                            style={{ animationDelay: `${(3 - rank) * 400}ms` }}
                            className="suma-shine pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/40 to-transparent"
                          />
                          {rank}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : null}

              {top.length > 3 ? (
                <ol className="suma-stagger divide-y divide-[#E6F0FA]">
                  {top.slice(3).map((entry, i) => {
                    const rank = i + 4;
                    const isMe = profile?.id === entry.profile_id;
                    const pct = maxKg > 0 ? Math.round(((entry.kg ?? 0) / maxKg) * 100) : 0;
                    return (
                      <li
                        key={entry.profile_id ?? rank}
                        style={{ animationDelay: `${i * 60}ms` }}
                        className={cn(
                          "suma-rise flex items-center gap-3 rounded-2xl px-2 py-3 transition-colors hover:bg-[#F4FAFF]",
                          isMe && "bg-[#EEF7FD] ring-1 ring-primary/40",
                        )}
                      >
                        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-secondary text-sm font-bold text-[#1B3B5F]">
                          {rank}
                        </span>
                        <span
                          aria-hidden="true"
                          className={cn(
                            "grid size-10 shrink-0 place-items-center rounded-full text-sm font-bold",
                            isMe ? "bg-primary text-white" : "bg-[#E3F1FC] text-primary",
                          )}
                        >
                          {initials(entry.full_name)}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-[#1B3B5F]">
                            {entry.full_name ?? "Sin nombre"}
                            {isMe ? <span className="ml-1.5 text-xs font-bold text-primary">(Tú)</span> : null}
                          </p>
                          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#E6EFF8]">
                            <div
                              className="suma-grow-x h-full rounded-full bg-gradient-to-r from-success to-primary"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                        <span className="shrink-0 text-sm font-extrabold text-[#1B3B5F]">
                          {formatKg(entry.kg ?? 0)}
                        </span>
                      </li>
                    );
                  })}
                </ol>
              ) : null}
            </CardContent>
            <CardWaveBottom variant="green" />
          </Card>
        )}
      </section>

      <p className="text-xs text-muted-foreground">
        *Datos de la plataforma SUMA: kg aprobados por las organizaciones y confirmados en
        recepción por las empresas. El valor en ofertas es referencial según los precios
        publicados; el MVP no registra pagos.
      </p>
    </div>
  );

  if (profile) {
    return <AppShell profile={profile}>{content}</AppShell>;
  }

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-[#EDF6FD] via-[#F5FAFE] to-[#EDF6FD]">
      <div
        aria-hidden="true"
        className="h-1.5 w-full bg-gradient-to-r from-[#257BC0] via-[#3B9AD9] to-[#82BE37]"
      />
      <header className="border-b border-border/80 bg-white/95 shadow-[0_4px_20px_rgba(27,59,95,0.05)] backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3">
          <Link href="/">
            <SumaLogo markClassName={SUMA_LOGO_HEADER_CLASS} showSubtitle />
          </Link>
          <div className="flex flex-wrap gap-2">
            <Link href="/" className={buttonVariants({ variant: "outline", className: "rounded-full px-4" })}>
              Volver
            </Link>
            <Link href="/registro" className={buttonVariants({ variant: "cta", className: "rounded-full px-4" })}>
              Únete a SUMA
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col p-4 py-6">{content}</main>
    </div>
  );
}
