// Progreso gamificado del reciclador: nivel por kg aprobados, misión semanal,
// logros y actividad reciente. Datos: RPC my_progress (0009) + mis entregas.
import Link from "next/link";

import { z } from "zod";

import { CardWaveBottom } from "@/components/brand/BottleIcons";
import { CompanyPageHeader } from "@/components/layout/CompanyPageHeader";
import { CountUp } from "@/components/motion/CountUp";
import { buttonVariants } from "@/components/ui/button";
import { requireProfile } from "@/features/auth/queries";
import { listMyCollections } from "@/features/collections/queries";
import { JoinOrganizationCard } from "@/features/spots/components/join-organization-card";
import {
  formatCOP,
  formatDate,
  formatKg,
  REVIEW_STATUS_LABELS,
  todayInBogota,
} from "@/lib/format";
import { myProgress } from "@/lib/rpc";
import { cn } from "@/lib/utils";

import { LevelRing } from "./level-ring";

const progressSchema = z.object({
  kg_approved: z.coerce.number(),
  kg_delivered: z.coerce.number(),
  routes_completed: z.coerce.number(),
  routes_assigned: z.coerce.number(),
  routes_open: z.coerce.number(),
  collections_pending: z.coerce.number(),
  collections_approved: z.coerce.number(),
  collections_rejected: z.coerce.number(),
  spots_collected: z.coerce.number(),
  spots_reported: z.coerce.number(),
  offers_contributed: z.coerce.number(),
  batches_shipped: z.coerce.number(),
  batches_received: z.coerce.number(),
  kg_in_received_batches: z.coerce.number(),
  last_delivery_at: z.string().nullable(),
  value_generated_cop: z.coerce.number().default(0),
  value_in_received_batches_cop: z.coerce.number().default(0),
});

const LEVELS = [
  { min: 0, name: "Semilla costera" },
  { min: 25, name: "Recolector" },
  { min: 75, name: "Guardacostas" },
  { min: 150, name: "Guardián del Caribe" },
  { min: 300, name: "Leyenda de la Playa" },
] as const;

type BadgeIcon = "check" | "leaf" | "route" | "trophy" | "pin" | "medal" | "target" | "truck" | "shield" | "flame";

function BadgeGlyph({ kind }: { kind: BadgeIcon }) {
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
    case "check":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M8.5 12.2l2.4 2.4 4.6-5" />
        </svg>
      );
    case "leaf":
      return (
        <svg {...common}>
          <path d="M7 19.5C7 12 13 6 20.5 6c0 7.5-6 13.5-13.5 13.5Z" />
          <path d="M7 19.5C10 14 14 10 20 6.5" />
        </svg>
      );
    case "route":
      return (
        <svg {...common}>
          <circle cx="6" cy="17.5" r="2.4" />
          <circle cx="17.5" cy="6.5" r="2.4" />
          <path d="M8.4 17.5H12c2 0 3-1.2 3-3V11" strokeDasharray="2.5 2.5" />
        </svg>
      );
    case "trophy":
      return (
        <svg {...common}>
          <path d="M7 4h10v5.5A5 5 0 0 1 7 9.5V4Z" />
          <path d="M7 6H4.5a2.5 2.5 0 0 0 2.6 2.5M17 6h2.5a2.5 2.5 0 0 1-2.6 2.5M12 14.5V18M8.5 21h7M12 18v3" />
        </svg>
      );
    case "pin":
      return (
        <svg {...common}>
          <path d="M12 21C12 21 18 14.8 18 9.8 18 6.4 15.3 4 12 4S6 6.4 6 9.8C6 14.8 12 21 12 21Z" />
          <circle cx="12" cy="9.8" r="2.4" />
        </svg>
      );
    case "medal":
      return (
        <svg {...common}>
          <circle cx="12" cy="14.5" r="5" />
          <path d="M9 10.2 6.5 3.5h4L12 7l1.5-3.5h4L15 10.2" />
          <path d="M12 12v.01" strokeWidth={3} />
        </svg>
      );
    case "target":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8.5" />
          <circle cx="12" cy="12" r="4.5" />
          <circle cx="12" cy="12" r="1" fill="currentColor" />
        </svg>
      );
    case "truck":
      return (
        <svg {...common}>
          <path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z" />
          <circle cx="7" cy="18" r="1.8" />
          <circle cx="17" cy="18" r="1.8" />
        </svg>
      );
    case "shield":
      return (
        <svg {...common}>
          <path d="M12 3l7 2.6V11c0 4.8-3 8.2-7 10-4-1.8-7-5.2-7-10V5.6L12 3Z" />
          <path d="M9 11.8l2.2 2.2 4-4.4" />
        </svg>
      );
    case "flame":
      return (
        <svg {...common}>
          <path d="M12 3c1 3-2 4.6-2 7a4 4 0 0 0 8 0c0-1.4-.5-2.4-1-3.4C15.4 8 17.5 10 17.5 13a5.5 5.5 0 0 1-11 0C6.5 8.6 10.5 6.3 12 3Z" />
        </svg>
      );
  }
}

export default async function Page() {
  const [profile, raw, collections] = await Promise.all([
    requireProfile(),
    myProgress(),
    listMyCollections(),
  ]);
  const progress = progressSchema.parse(raw);
  const estimatedCOP = progress.value_generated_cop;
  const kgApproved = progress.kg_approved;

  // Nivel actual y siguiente (1 kg aprobado = 1 XP)
  const levelIndex = LEVELS.reduce(
    (acc, level, i) => (kgApproved >= level.min ? i : acc),
    0,
  );
  const level = LEVELS[levelIndex];
  const nextLevel = LEVELS[levelIndex + 1] ?? null;
  const xpInLevel = kgApproved - level.min;
  const levelSpan = nextLevel ? nextLevel.min - level.min : xpInLevel;
  const levelPct = nextLevel && levelSpan > 0 ? (xpInLevel / levelSpan) * 100 : 100;
  const remainingToNext = nextLevel ? nextLevel.min - kgApproved : 0;

  // Tu semana: ventanas de 7 días sobre entregas aprobadas
  const approved = collections.filter((c) => c.review === "aprobada");
  const DAY_MS = 86_400_000;
  const now = Date.parse(todayInBogota());
  const kgBetween = (from: number, to: number) =>
    approved
      .filter((c) => {
        const t = Date.parse(c.created_at);
        return t >= from && t < to;
      })
      .reduce((sum, c) => sum + Number(c.weight_kg), 0);
  const kgThisWeek = kgBetween(now - 7 * DAY_MS, now + DAY_MS);
  const kgPrevWeek = kgBetween(now - 14 * DAY_MS, now - 7 * DAY_MS);
  const deltaWeek = kgThisWeek - kgPrevWeek;
  let streak = 0;
  for (let i = 0; i < 52; i += 1) {
    const end = now - i * 7 * DAY_MS + (i === 0 ? DAY_MS : 0);
    if (kgBetween(end - 7 * DAY_MS, end) > 0) streak += 1;
    else break;
  }
  const approvedKgCollections = approved.reduce((sum, c) => sum + Number(c.weight_kg), 0);
  const avgPrice = approvedKgCollections > 0 ? estimatedCOP / approvedKgCollections : 0;
  const weeklyGoal =
    kgThisWeek === 0 ? 25 : Math.ceil(kgThisWeek / 25) * 25;
  const weeklyPct = Math.min(100, (kgThisWeek / weeklyGoal) * 100);

  const initials = (profile.full_name || "R")
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");

  const achievements: {
    id: string;
    label: string;
    desc: string;
    icon: BadgeIcon;
    unlocked: boolean;
    progress: string;
  }[] = [
    {
      id: "primera",
      label: "Primera entrega aprobada",
      desc: "Tu material pasó la revisión de la organización.",
      icon: "check",
      unlocked: progress.collections_approved >= 1,
      progress: `${Math.min(progress.collections_approved, 1)}/1 aprobada`,
    },
    {
      id: "kg50",
      label: "50 kg aprobados",
      desc: "Ya llevas medio quintal de playa limpia.",
      icon: "leaf",
      unlocked: kgApproved >= 50,
      progress: `${formatKg(Math.min(kgApproved, 50))} de 50 kg`,
    },
    {
      id: "kg100",
      label: "100 kg aprobados",
      desc: "Tres cifras de plástico fuera de la calle.",
      icon: "leaf",
      unlocked: kgApproved >= 100,
      progress: `${formatKg(Math.min(kgApproved, 100))} de 100 kg`,
    },
    {
      id: "kg250",
      label: "250 kg aprobados",
      desc: "Nivel leyenda: tu ruta ya es referencia.",
      icon: "trophy",
      unlocked: kgApproved >= 250,
      progress: `${formatKg(Math.min(kgApproved, 250))} de 250 kg`,
    },
    {
      id: "ruta1",
      label: "Primera ruta completada",
      desc: "Cerraste tu primera recogida asignada.",
      icon: "route",
      unlocked: progress.routes_completed >= 1,
      progress: `${Math.min(progress.routes_completed, 1)}/1 ruta`,
    },
    {
      id: "rutas10",
      label: "10 rutas completadas",
      desc: "Constancia de barrio y de playa.",
      icon: "route",
      unlocked: progress.routes_completed >= 10,
      progress: `${Math.min(progress.routes_completed, 10)}/10 rutas`,
    },
    {
      id: "foco1",
      label: "Primer foco recogido",
      desc: "Dejaste una playa o un canal limpio.",
      icon: "pin",
      unlocked: progress.spots_collected >= 1,
      progress: `${Math.min(progress.spots_collected, 1)}/1 foco`,
    },
    {
      id: "focos10",
      label: "10 focos recogidos",
      desc: "Tu zona ya conoce tu nombre.",
      icon: "medal",
      unlocked: progress.spots_collected >= 10,
      progress: `${Math.min(progress.spots_collected, 10)}/10 focos`,
    },
    {
      id: "ofertas3",
      label: "Aliado de la industria",
      desc: "Aportaste material a 3 ofertas de empresas.",
      icon: "target",
      unlocked: progress.offers_contributed >= 3,
      progress: `${Math.min(progress.offers_contributed, 3)}/3 ofertas`,
    },
    {
      id: "lote",
      label: "Del foco a la planta",
      desc: "Una empresa ya recibió tu material en su planta.",
      icon: "truck",
      unlocked: progress.batches_received >= 1 || progress.kg_in_received_batches > 0,
      progress:
        progress.batches_received > 0
          ? `${progress.batches_received} lote(s) recibido(s)`
          : "0 lotes recibidos",
    },
    {
      id: "calidad",
      label: "Manos limpias",
      desc: "5+ entregas aprobadas sin ningún rechazo.",
      icon: "shield",
      unlocked: progress.collections_approved >= 5 && progress.collections_rejected === 0,
      progress: `${progress.collections_approved}/5 aprobadas · ${progress.collections_rejected} rechazadas`,
    },
    {
      id: "racha",
      label: "Constancia costera",
      desc: "2 semanas seguidas entregando material aprobado.",
      icon: "flame",
      unlocked: streak >= 2,
      progress: `${Math.min(streak, 2)}/2 semanas`,
    },
  ];
  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  const impactRows = [
    { label: "Kg entregados", value: formatKg(progress.kg_delivered) },
    {
      label: "Rutas completadas / asignadas",
      value: `${progress.routes_completed} / ${progress.routes_assigned}`,
      hint: `${progress.routes_open} por hacer`,
    },
    {
      label: "Focos recogidos / reportados por ti",
      value: `${progress.spots_collected} / ${progress.spots_reported}`,
    },
    { label: "Ofertas a las que aportaste", value: String(progress.offers_contributed) },
    {
      label: "Kg que ya recibió una empresa",
      value: formatKg(progress.kg_in_received_batches),
      hint: `${formatCOP(progress.value_in_received_batches_cop)} en material`,
    },
    {
      label: "Lotes con tus entregas",
      value: `${progress.batches_shipped} enviados · ${progress.batches_received} recibidos`,
    },
  ];

  const recent = collections.slice(0, 5);
  const reviewBadge: Record<string, string> = {
    pendiente: "bg-[#FFF6DF] text-[#8E5B00]",
    aprobada: "bg-accent text-[#2A5B10]",
    rechazada: "bg-[#FEECEC] text-[#B42318]",
  };

  return (
    <main className="space-y-6">
      <CompanyPageHeader
        title="Mi progreso"
        subtitle="Tu nivel, tu racha y tus logros como reciclador de Cartagena."
      />

      {/* Héroe de nivel */}
      <article className="overflow-hidden rounded-3xl bg-white shadow-[0_10px_30px_rgba(27,59,95,0.07)] ring-1 ring-border">
        <div className="flex flex-wrap items-center gap-5 p-6 pb-4">
          <LevelRing pct={levelPct}>
            <span className="text-xl font-extrabold text-foreground">{initials}</span>
            <span className="text-[11px] font-bold tracking-wide text-success uppercase">
              Nivel {levelIndex + 1}
            </span>
          </LevelRing>

          <div className="min-w-64 flex-1">
            <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              {level.name}
            </p>
            <p className="mt-0.5 text-3xl font-extrabold text-foreground">
              <CountUp value={kgApproved} format="kg" />
              <span className="text-base font-semibold text-muted-foreground"> aprobados</span>
            </p>
            <p className="text-sm font-semibold text-success">
              ≈ <CountUp value={estimatedCOP} format="cop" /> generados*
            </p>

            <div
              role="progressbar"
              aria-label={
                nextLevel
                  ? `Progreso hacia el nivel ${nextLevel.name}`
                  : "Nivel máximo alcanzado"
              }
              aria-valuenow={Math.round(levelPct)}
              aria-valuemin={0}
              aria-valuemax={100}
              className="mt-3 h-3 w-full overflow-hidden rounded-full bg-[#E6EFF8]"
            >
              <div
                className="suma-grow-x h-full rounded-full bg-gradient-to-r from-success to-primary transition-all"
                style={{ width: `${levelPct}%` }}
              />
            </div>
            <p className="mt-1.5 text-xs text-muted-foreground">
              {nextLevel
                ? `Faltan ${formatKg(remainingToNext)} para ser ${nextLevel.name} (1 kg aprobado = 1 XP)`
                : "Nivel máximo alcanzado. ¡Leyenda de la playa!"}
            </p>
          </div>

          {progress.routes_open > 0 ? (
            <Link
              href="/reciclador/rutas"
              className={cn(buttonVariants({ variant: "cta" }), "w-full rounded-full sm:w-auto")}
            >
              Registrar entrega →
            </Link>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-[#E6F0FA] px-6 py-3 text-sm text-muted-foreground">
          <span className="rounded-full bg-[#FFF6DF] px-3 py-1 text-xs font-semibold text-[#8E5B00]">
            Pendientes: {progress.collections_pending}
          </span>
          <span className="rounded-full bg-accent px-3 py-1 text-xs font-semibold text-[#2A5B10]">
            Aprobadas: {progress.collections_approved}
          </span>
          <span className="rounded-full bg-[#FEECEC] px-3 py-1 text-xs font-semibold text-[#B42318]">
            Rechazadas: {progress.collections_rejected}
          </span>
          <span className="text-xs">
            Última entrega:{" "}
            <strong className="font-semibold text-foreground">
              {progress.last_delivery_at ? formatDate(progress.last_delivery_at) : "Sin entregas"}
            </strong>
          </span>
        </div>
        <p className="px-6 pb-3 text-xs text-muted-foreground">
          *Estimado según el precio por kg de cada oferta y tus kg aprobados. El pago lo gestiona tu organización.
        </p>
        <CardWaveBottom variant="green" />
      </article>

      {/* Misión semanal + racha */}
      <section
        aria-labelledby="tu-semana"
        className="rounded-3xl bg-white p-6 shadow-[0_10px_30px_rgba(27,59,95,0.07)] ring-1 ring-border"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="tu-semana" className="text-lg font-bold text-foreground">
            Misión de esta semana
          </h2>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF3E0] px-3 py-1 text-xs font-bold text-[#9A5B00]">
            <BadgeGlyph kind="flame" />
            Racha: {streak} {streak === 1 ? "semana" : "semanas"}
          </span>
        </div>

        <div className="mt-4 grid gap-5 sm:grid-cols-3">
          <div className="min-w-0 sm:col-span-2">
            <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Kg aprobados esta semana
            </p>
            <p className="mt-1 text-2xl font-extrabold text-foreground">
              <CountUp value={kgThisWeek} format="kg" />
              <span className="text-base font-semibold text-muted-foreground">
                {" "}
                de {formatKg(weeklyGoal)}
              </span>
            </p>
            <div
              role="progressbar"
              aria-label="Avance de la misión semanal"
              aria-valuenow={Math.round(weeklyPct)}
              aria-valuemin={0}
              aria-valuemax={100}
              className="mt-2 h-3 w-full overflow-hidden rounded-full bg-[#E6EFF8]"
            >
              <div
                className="suma-grow-x h-full rounded-full bg-gradient-to-r from-success to-success-dark transition-all"
                style={{ width: `${weeklyPct}%` }}
              />
            </div>
            <p className="mt-1.5 text-xs text-muted-foreground">
              {kgPrevWeek === 0 && kgThisWeek > 0
                ? "Primera semana con entregas aprobadas registrada"
                : deltaWeek >= 0
                  ? `+${formatKg(deltaWeek)} frente a la semana pasada (${formatKg(kgPrevWeek)})`
                  : `${formatKg(Math.abs(deltaWeek))} menos que la semana pasada (${formatKg(kgPrevWeek)})`}
            </p>
          </div>
          <div className="min-w-0 rounded-2xl bg-[#F4FAFF] p-4 ring-1 ring-border">
            <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Próximo hito
            </p>
            <p className="mt-1 text-xl font-extrabold text-foreground">
              {nextLevel ? formatKg(nextLevel.min) : formatKg(kgApproved)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Faltan {formatKg(remainingToNext)}
              {avgPrice > 0 ? ` ≈ ${formatCOP(remainingToNext * avgPrice)}` : ""} para subir
              de nivel
            </p>
          </div>
        </div>
      </section>

      {/* Logros */}
      <section aria-labelledby="logros" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="logros" className="text-lg font-bold text-foreground">
            Logros
          </h2>
          <p className="text-sm text-muted-foreground">
            {unlockedCount} de {achievements.length} desbloqueados
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-4">
          {achievements.map((badge, idx) => (
            <article
              key={badge.id}
              style={{ animationDelay: `${idx * 55}ms` }}
              className={cn(
                "suma-rise flex flex-col items-start gap-2.5 rounded-3xl sm:flex-row sm:gap-3 bg-white p-4 shadow-[0_10px_28px_rgba(27,59,95,0.06)] ring-1",
                badge.unlocked ? "ring-success/40" : "opacity-70 ring-border",
              )}
            >
              <span
                aria-hidden="true"
                style={{ animationDelay: `${idx * 55}ms` }}
                className={cn(
                  "grid size-11 shrink-0 place-items-center rounded-full sm:size-12",
                  badge.unlocked
                    ? "suma-pop bg-success text-white"
                    : "bg-secondary text-muted-foreground",
                )}
              >
                <BadgeGlyph kind={badge.icon} />
              </span>
              <div className="min-w-0">
                <h3 className="text-sm leading-snug font-bold text-foreground">{badge.label}</h3>
                <p className="mt-0.5 text-xs leading-snug text-muted-foreground">{badge.desc}</p>
                <p
                  className={cn(
                    "mt-1.5 text-xs font-semibold",
                    badge.unlocked ? "text-success" : "text-muted-foreground",
                  )}
                >
                  {badge.unlocked ? "Desbloqueado" : badge.progress}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Impacto personal + actividad reciente */}
      <div className="grid gap-6 lg:grid-cols-5">
        <section
          aria-labelledby="tu-impacto"
          className="min-w-0 rounded-3xl bg-white p-6 shadow-[0_10px_30px_rgba(27,59,95,0.07)] ring-1 ring-border lg:col-span-2"
        >
          <h2 id="tu-impacto" className="text-lg font-bold text-foreground">
            Tu impacto
          </h2>
          <dl className="mt-3 divide-y divide-[#E6F0FA]">
            {impactRows.map((row) => (
              <div key={row.label} className="flex items-baseline justify-between gap-3 py-2.5">
                <dt className="min-w-0 flex-1 text-sm text-muted-foreground">{row.label}</dt>
                <dd className="min-w-0 text-right break-words">
                  <span className="block text-sm font-bold text-foreground">{row.value}</span>
                  {row.hint ? <span className="block text-xs text-muted-foreground">{row.hint}</span> : null}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section
          aria-labelledby="actividad-reciente"
          className="min-w-0 rounded-3xl bg-white p-6 shadow-[0_10px_30px_rgba(27,59,95,0.07)] ring-1 ring-border lg:col-span-3"
        >
          <h2 id="actividad-reciente" className="text-lg font-bold text-foreground">
            Actividad reciente
          </h2>
          {recent.length === 0 ? (
            <div className="mt-3 space-y-3">
              <p className="text-sm text-muted-foreground">
                Aún no registras entregas. Tu primera recogida empieza en Mis rutas.
              </p>
              <Link
                href="/reciclador/rutas"
                className={cn(buttonVariants({ variant: "cta" }), "rounded-full")}
              >
                Ver mis rutas →
              </Link>
            </div>
          ) : (
            <ul className="suma-stagger mt-3 divide-y divide-[#E6F0FA]">
              {recent.map((c) => (
                <li key={c.id} className="flex items-center gap-3 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {formatKg(c.weight_kg)} · {c.material.category} · {c.material.presentation}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {c.origin ?? "Origen no indicado"} · {formatDate(c.created_at)}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold",
                      reviewBadge[c.review] ?? "bg-secondary text-foreground",
                    )}
                  >
                    {REVIEW_STATUS_LABELS[c.review]}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {profile.subrole === "individual" ? <JoinOrganizationCard /> : null}
    </main>
  );
}
