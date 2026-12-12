"use client";

import Link from "next/link";
import { useActionState, useState } from "react";

import { signUp, type ActionResult } from "@/features/auth/actions";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const initial: ActionResult = { ok: false };

const selectClass =
  "h-8 w-full rounded-lg border border-input bg-transparent px-2.5 py-1 text-base outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm";

const ROLES = [
  { value: "avistador", label: "Avistador" },
  { value: "reciclador", label: "Reciclador" },
  { value: "empresa", label: "Empresa" },
  { value: "organizacion", label: "Organizacion" },
] as const;

export function RegisterForm() {
  const [state, action, pending] = useActionState(signUp, initial);
  const [role, setRole] = useState<string>("avistador");
  const [subrole, setSubrole] = useState<string>("");

  if (state.ok) {
    return (
      <Alert>
        <AlertDescription>
          Revisa tu correo para confirmar la cuenta. Luego{" "}
          <Link href="/login" className="underline">
            inicia sesion
          </Link>
          .
        </AlertDescription>
      </Alert>
    );
  }

  const subroles =
    role === "avistador"
      ? [
          { value: "persona", label: "Persona" },
          { value: "comercio", label: "Comercio" },
        ]
      : role === "reciclador"
        ? [
            { value: "individual", label: "Individual" },
            { value: "miembro", label: "Miembro de una organizacion" },
          ]
        : [];
  const effectiveSub = subroles.some((s) => s.value === subrole) ? subrole : "";
  const needsCompany =
    role === "empresa" ||
    role === "organizacion" ||
    (role === "avistador" && effectiveSub === "comercio");
  const companyRequired = role === "empresa" || role === "organizacion";
  const isMember = role === "reciclador" && effectiveSub === "miembro";

  return (
    <form action={action} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="role">Rol</Label>
        <select
          id="role"
          name="role"
          className={selectClass}
          value={role}
          onChange={(e) => {
            setRole(e.target.value);
            setSubrole("");
          }}
        >
          {ROLES.map((r) => (
            <option key={r.value} value={r.value}>
              {r.label}
            </option>
          ))}
        </select>
      </div>

      {subroles.length > 0 ? (
        <div className="space-y-2">
          <Label htmlFor="subrole">Tipo</Label>
          <select
            id="subrole"
            name="subrole"
            className={selectClass}
            value={effectiveSub}
            onChange={(e) => setSubrole(e.target.value)}
            required
          >
            <option value="" disabled>
              Selecciona una opcion
            </option>
            {subroles.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      ) : null}

      <div className="space-y-2">
        <Label htmlFor="full_name">Nombre completo</Label>
        <Input id="full_name" name="full_name" autoComplete="name" required />
      </div>

      {needsCompany ? (
        <div className="space-y-2">
          <Label htmlFor="company_name">
            {role === "organizacion"
              ? "Nombre de la organizacion"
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
            required
          />
          <p className="text-xs text-muted-foreground">
            La organización lo genera desde su panel (vigente 15 minutos).
          </p>
        </div>
      ) : null}

      <div className="space-y-2">
        <Label htmlFor="phone">Telefono (opcional)</Label>
        <Input id="phone" name="phone" type="tel" autoComplete="tel" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="email">Correo</Label>
        <Input id="email" name="email" type="email" autoComplete="email" required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">Contraseña</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={6}
        />
      </div>

      {state.error ? (
        <Alert variant="destructive">
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      ) : null}
      <Button
        type="submit"
        className="w-full rounded-full bg-gradient-to-r from-[#86C23B] to-[#6DA924] font-semibold text-white shadow-[0_6px_16px_rgba(109,169,36,0.28)] hover:brightness-105"
        disabled={pending}
      >
        {pending ? "Creando cuenta..." : "Crear cuenta →"}
      </Button>
      <p className="text-center text-sm text-muted-foreground">
        ¿Ya tienes cuenta?{" "}
        <Link href="/login" className="font-semibold text-[#257BC0] underline">
          Inicia sesión
        </Link>
      </p>
    </form>
  );
}
