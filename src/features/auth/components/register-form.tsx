"use client";

import Link from "next/link";
import { useActionState, useState } from "react";

import { signUp, type ActionResult } from "@/features/auth/actions";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { Spinner } from "@/components/feedback/Spinner";
import { useSubmitKeepingValues } from "@/lib/use-submit-keeping-values";

const initial: ActionResult = { ok: false };

type RoleValue = "reciclador" | "avistador" | "empresa" | "organizacion";

const ROLES: { value: RoleValue; label: string; description: string }[] = [
  {
    value: "reciclador",
    label: "Reciclador",
    description: "Recoge plástico, registra entregas y genera ingresos.",
  },
  {
    value: "avistador",
    label: "Avistador",
    description: "Reporta focos de plástico en playas y canales.",
  },
  {
    value: "empresa",
    label: "Empresa",
    description: "Publica ofertas y compra material recuperado trazable.",
  },
  {
    value: "organizacion",
    label: "Organización",
    description: "Acepta ofertas, asigna rutas y aprueba entregas.",
  },
];


function RoleGlyph({ role }: { role: RoleValue }) {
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
  switch (role) {
    case "reciclador":
      return (
        <svg {...common}>
          <path d="M7 19.5C7 12 13 6 20.5 6c0 7.5-6 13.5-13.5 13.5Z" />
          <path d="M7 19.5C10 14 14 10 20 6.5" />
        </svg>
      );
    case "avistador":
      return (
        <svg {...common}>
          <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      );
    case "empresa":
      return (
        <svg {...common}>
          <path d="M3 21V10l6 4v-4l6 4V6h6v15H3Z" />
          <path d="M7 17h2M11 17h2M15 17h2" />
        </svg>
      );
    case "organizacion":
      return (
        <svg {...common}>
          <circle cx="9" cy="8" r="3.2" />
          <path d="M3.5 19.5c.8-3 2.9-4.5 5.5-4.5s4.7 1.5 5.5 4.5" />
          <circle cx="17" cy="9" r="2.6" />
          <path d="M16.5 15.2c2 .3 3.4 1.7 4 4.3" />
        </svg>
      );
  }
}

export function RegisterForm() {
  const [state, action, pending] = useActionState(signUp, initial);
  const [role, setRole] = useState<RoleValue>("reciclador");
  const [subrole, setSubrole] = useState<string>("individual");
  const [showPassword, setShowPassword] = useState(false);
  const { onSubmit } = useSubmitKeepingValues(action);

  if (state.ok) {
    return (
      <Alert>
        <AlertDescription>
          Revisa tu correo para confirmar la cuenta. Luego{" "}
          <Link href="/login" className="underline">
            inicia sesión
          </Link>
          .
        </AlertDescription>
      </Alert>
    );
  }

  const subroles =
    role === "avistador"
      ? [
          { value: "persona", label: "Persona", description: "Vecino o visitante de la zona costera" },
          { value: "comercio", label: "Comercio", description: "Hotel, restaurante o negocio local" },
        ]
      : role === "reciclador"
        ? [
            { value: "individual", label: "Individual", description: "Trabajo por mi cuenta; puedo unirme a una organización después" },
            { value: "miembro", label: "Con organización", description: "Tengo código de invitación" },
          ]
        : [];
  const effectiveSub = subroles.some((s) => s.value === subrole)
    ? subrole
    : (subroles[0]?.value ?? "");
  const needsCompany =
    role === "empresa" ||
    role === "organizacion" ||
    (role === "avistador" && effectiveSub === "comercio");
  const companyRequired = role === "empresa" || role === "organizacion";
  const isMember = role === "reciclador" && effectiveSub === "miembro";

  function pickRole(next: RoleValue) {
    setRole(next);
    setSubrole(next === "avistador" ? "persona" : "individual");
  }

  return (
    <form action={action} onSubmit={onSubmit} className="space-y-4">
      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">¿Cómo quieres participar?</legend>
        <div className="grid grid-cols-2 gap-2.5">
          {ROLES.map((r) => (
            <label key={r.value} className="cursor-pointer">
              <input
                type="radio"
                name="role"
                value={r.value}
                checked={role === r.value}
                onChange={() => pickRole(r.value)}
                className="peer sr-only"
              />
              <span
                className={cn(
                  "flex min-h-28 flex-col gap-1.5 rounded-2xl border-2 border-border bg-card p-3 sm:p-3.5 transition-all",
                  "peer-focus-visible:ring-3 peer-focus-visible:ring-ring/50",
                  "hover:border-primary/60 peer-checked:border-primary peer-checked:bg-secondary peer-checked:shadow-xs",
                  role === r.value && "border-primary bg-secondary shadow-xs",
                )}
              >
                <span className="grid size-10 place-items-center rounded-full bg-secondary text-primary peer-checked:bg-primary">
                  <RoleGlyph role={r.value} />
                </span>
                <span className="text-sm font-bold text-foreground">{r.label}</span>
                <span className="text-xs leading-snug text-muted-foreground">{r.description}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {subroles.length > 0 ? (
        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">Tipo</legend>
          <div className="grid grid-cols-2 gap-2.5">
            {subroles.map((s) => (
              <label key={s.value} className="cursor-pointer">
                <input
                  type="radio"
                  name="subrole"
                  value={s.value}
                  checked={effectiveSub === s.value}
                  onChange={() => setSubrole(s.value)}
                  className="peer sr-only"
                />
                <span
                  className={cn(
                    "flex min-h-16 flex-col justify-center rounded-2xl border-2 border-border bg-card px-3.5 py-2.5 transition-all",
                    "peer-focus-visible:ring-3 peer-focus-visible:ring-ring/50",
                    "hover:border-primary/60 peer-checked:border-primary peer-checked:bg-secondary",
                    effectiveSub === s.value && "border-primary bg-secondary",
                  )}
                >
                  <span className="text-sm font-bold text-foreground">{s.label}</span>
                  <span className="text-xs leading-snug text-muted-foreground">{s.description}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      ) : null}

      <div className="space-y-2">
        <Label htmlFor="full_name">Nombre completo</Label>
        <Input id="full_name" name="full_name" autoComplete="name" required />
      </div>

      {needsCompany ? (
        <div className="space-y-2">
          <Label htmlFor="company_name">
            {role === "organizacion"
              ? "Nombre de la organización"
              : role === "empresa"
                ? "Nombre de la empresa"
                : "Nombre del comercio (opcional)"}
          </Label>
          <Input id="company_name" name="company_name" required={companyRequired} />
        </div>
      ) : null}

      {isMember ? (
        <div className="space-y-2">
          <Label htmlFor="invite_code">Código de invitación</Label>
          <Input
            id="invite_code"
            name="invite_code"
            placeholder="RYG-XXXX-XXXX"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            onInput={(event) => {
              event.currentTarget.value = event.currentTarget.value.toUpperCase();
            }}
            required
          />
          <p className="text-xs text-muted-foreground">
            La organización lo genera desde su panel (vigente 15 minutos).
          </p>
        </div>
      ) : null}

      <div className="space-y-2">
        <Label htmlFor="phone">Teléfono (opcional)</Label>
        <Input id="phone" name="phone" type="tel" autoComplete="tel" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="email">Correo electrónico</Label>
        <Input id="email" name="email" type="email" autoComplete="email" required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">Contraseña</Label>
        <div className="relative">
          <Input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            required
            minLength={6}
            className="pr-12"
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
            aria-pressed={showPassword}
            className="absolute inset-y-0 right-0 grid w-12 place-items-center rounded-r-xl text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-5" aria-hidden="true">
              {showPassword ? (
                <path d="M3 3l18 18M10.6 6.1A9.8 9.8 0 0 1 12 6c6 0 9.5 6 9.5 6a17.4 17.4 0 0 1-2.7 3.4M6.6 6.8A16.9 16.9 0 0 0 2.5 12S6 18 12 18c1.4 0 2.7-.3 3.8-.8" />
              ) : (
                <>
                  <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
                  <circle cx="12" cy="12" r="3" />
                </>
              )}
            </svg>
          </button>
        </div>
        <p className="text-xs text-muted-foreground">Mínimo 6 caracteres.</p>
      </div>

      {state.error ? (
        <Alert key={state.error} variant="destructive" className="suma-shake">
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      ) : null}
      <Button
        type="submit"
        variant="cta"
        size="lg"
        className="w-full rounded-full"
        disabled={pending}
      >
        {pending ? <><Spinner /> Creando cuenta…</> : "Crear cuenta →"}
      </Button>
      <p className="text-center text-sm text-muted-foreground">
        ¿Ya tienes cuenta?{" "}
        <Link href="/login" className="font-semibold text-primary underline">
          Inicia sesión
        </Link>
      </p>
    </form>
  );
}
