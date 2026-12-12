"use client";

import { useActionState, useState } from "react";


import { CardWaveBottom } from "@/components/brand/BottleIcons";
import { CollectorRoleIcon } from "@/components/brand/SumaIcons";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { initialActionResult } from "@/lib/action-result";
import { cn } from "@/lib/utils";

import { becomeCollectorAction } from "../actions";
import { Spinner } from "@/components/feedback/Spinner";

export function BecomeCollectorCard() {
  const [state, formAction, pending] = useActionState(becomeCollectorAction, initialActionResult);
  const [kind, setKind] = useState<"individual" | "miembro">("individual");

  return (
    <article className="overflow-hidden rounded-3xl bg-white shadow-[0_10px_30px_rgba(27,59,95,0.07)] ring-1 ring-border">
      <div className="space-y-5 p-6 pb-4">
        <div className="flex items-start gap-3.5">
          <CollectorRoleIcon className="size-14 shrink-0" />
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-foreground">Quiero ser reciclador</h2>
            <p className="text-sm text-muted-foreground">
              Al cambiar de rol se cambia tu panel: dejarás de ver el de avistador y pasarás al de reciclador.
            </p>
          </div>
        </div>

        <form action={formAction} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <label
              className={cn(
                "flex min-h-12 cursor-pointer items-center gap-2.5 rounded-2xl border p-3.5 text-sm font-medium transition-colors",
                kind === "individual"
                  ? "border-[#257BC0] bg-[#EEF7FE] text-foreground"
                  : "border-border bg-white text-muted-foreground hover:bg-[#F7FBFF]",
              )}
            >
              <input
                type="radio"
                className="size-5 shrink-0 accent-primary"
                name="kind"
                value="individual"
                checked={kind === "individual"}
                onChange={() => setKind("individual")}
              />
              Reciclador individual
            </label>
            <label
              className={cn(
                "flex min-h-12 cursor-pointer items-center gap-2.5 rounded-2xl border p-3.5 text-sm font-medium transition-colors",
                kind === "miembro"
                  ? "border-[#257BC0] bg-[#EEF7FE] text-foreground"
                  : "border-border bg-white text-muted-foreground hover:bg-[#F7FBFF]",
              )}
            >
              <input
                type="radio"
                className="size-5 shrink-0 accent-primary"
                name="kind"
                value="miembro"
                checked={kind === "miembro"}
                onChange={() => setKind("miembro")}
              />
              Miembro de una organización
            </label>
          </div>

          {kind === "miembro" ? (
            <div className="space-y-2">
              <Label htmlFor="invite_code">Código de invitación</Label>
              <Input
                id="invite_code"
                name="invite_code"
                required
                placeholder="RYG-XXXX-XXXX"
              />
            </div>
          ) : null}

          {state.error ? (
            <Alert variant="destructive">
              <AlertDescription>{state.error}</AlertDescription>
            </Alert>
          ) : null}
          {state.message ? (
            <Alert>
              <AlertDescription>{state.message}</AlertDescription>
            </Alert>
          ) : null}

          <Button type="submit" variant="cta" disabled={pending} className="rounded-full">
            {pending ? <><Spinner /> Cambiando…</> : "Cambiar a reciclador →"}
          </Button>
        </form>
      </div>
      <CardWaveBottom variant="green" />
    </article>
  );
}
