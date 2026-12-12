"use client";

import Link from "next/link";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-xl space-y-4 py-8">
      <Alert variant="destructive" className="rounded-2xl">
        <AlertDescription className="space-y-2">
          <p className="font-semibold">No se pudo cargar esta pantalla.</p>
          <p>
            Vuelve a intentarlo. Si sigue fallando, revisa tu conexión o vuelve a tu panel y
            entra de nuevo a esta sección.
          </p>
          {error.digest ? (
            <p className="font-mono text-xs">Código del error: {error.digest}</p>
          ) : null}
        </AlertDescription>
      </Alert>
      <div className="flex flex-wrap gap-2">
        <Button onClick={reset} variant="cta" className="rounded-full">
          Reintentar
        </Button>
        {/* "/" redirige al panel del rol con sesion. */}
        <Link href="/" className={cn(buttonVariants({ variant: "outline" }), "rounded-full")}>
          Ir a mi panel
        </Link>
      </div>
    </div>
  );
}
