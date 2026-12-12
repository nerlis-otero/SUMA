"use client";

import { useActionState } from "react";


import { CardWaveBottom } from "@/components/brand/BottleIcons";
import { CollectorRoleIcon } from "@/components/brand/SumaIcons";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { initialActionResult } from "@/lib/action-result";
import { useSubmitKeepingValues } from "@/lib/use-submit-keeping-values";

import { joinOrganizationAction } from "../actions";
import { Spinner } from "@/components/feedback/Spinner";

export function JoinOrganizationCard() {
  const [state, formAction, pending] = useActionState(
    joinOrganizationAction,
    initialActionResult,
  );
  const { onSubmit } = useSubmitKeepingValues(formAction);

  return (
    <article className="overflow-hidden rounded-3xl bg-white shadow-[0_10px_30px_rgba(27,59,95,0.07)] ring-1 ring-border">
      <div className="space-y-4 p-6 pb-4">
        <div className="flex items-start gap-3.5">
          <CollectorRoleIcon className="size-14 shrink-0" />
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-foreground">
              Unirme a una organización
            </h2>
            <p className="text-sm text-muted-foreground">
              Como reciclador individual puedes reportar focos, pero las rutas y las entregas a ofertas
              llegan a través de una organización. Pídele a una organización recicladora un código de
              invitación (vale 15 minutos y sirve una sola vez) e ingrésalo aquí.
            </p>
          </div>
        </div>

        <form action={formAction} onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="join_invite_code">Código de invitación</Label>
            <Input
              id="join_invite_code"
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
          </div>
          {state.error ? (
            <Alert variant="destructive">
              <AlertDescription>{state.error}</AlertDescription>
            </Alert>
          ) : null}
          <Button type="submit" variant="brand" disabled={pending} className="rounded-full">
            {pending ? <><Spinner /> Uniéndome…</> : "Unirme a organización →"}
          </Button>
        </form>
      </div>
      <CardWaveBottom variant="ocean" />
    </article>
  );
}
