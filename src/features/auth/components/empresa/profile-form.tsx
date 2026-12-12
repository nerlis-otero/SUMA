"use client";

import { useActionState } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateProfileAction } from "@/features/auth/profile-actions";
import { initialActionResult } from "@/lib/action-result";
import { Spinner } from "@/components/feedback/Spinner";

type Props = { fullName: string; companyName: string; phone: string };

export function ProfileForm({ fullName, companyName, phone }: Props) {
  const [state, formAction, pending] = useActionState(
    updateProfileAction,
    initialActionResult,
  );

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="full_name">Nombre</Label>
        <Input id="full_name" name="full_name" defaultValue={fullName} required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="company_name">Empresa</Label>
        <Input id="company_name" name="company_name" defaultValue={companyName} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="phone">Teléfono</Label>
        <Input id="phone" name="phone" type="tel" defaultValue={phone} />
      </div>
      {state.error ? (
        <Alert variant="destructive">
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      ) : null}
      {state.ok && state.message ? (
        <Alert>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}
      <Button type="submit" variant="brand" className="rounded-full" disabled={pending}>
        {pending ? <><Spinner /> Guardando…</> : "Guardar cambios"}
      </Button>
    </form>
  );
}
