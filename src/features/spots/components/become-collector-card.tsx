"use client";

import { useActionState, useState } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { initialActionResult } from "@/lib/action-result";

import { becomeCollectorAction } from "../actions";

export function BecomeCollectorCard() {
  const [state, formAction, pending] = useActionState(becomeCollectorAction, initialActionResult);
  const [kind, setKind] = useState<"individual" | "miembro">("individual");

  return (
    <Card>
      <CardHeader>
        <CardTitle>Quiero ser reciclador</CardTitle>
        <CardDescription>
          Al cambiar de rol se cambia tu panel: dejarás de ver el de avistador y pasarás al de reciclador.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-4">
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="radio"
                name="kind"
                value="individual"
                checked={kind === "individual"}
                onChange={() => setKind("individual")}
              />
              Reciclador individual
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="radio"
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
              <Label htmlFor="org_id">Código de la organización</Label>
              <Input id="org_id" name="org_id" required placeholder="Pega el código que te dio la organización" />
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
          <Button type="submit" disabled={pending}>
            {pending ? "Cambiando…" : "Cambiar a reciclador"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
