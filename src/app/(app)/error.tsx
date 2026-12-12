"use client";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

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
          <p className="font-semibold">Algo salió mal y no pudimos cargar esta pantalla.</p>
          <p>
            Intenta de nuevo. Si el error persiste, recarga la página o vuelve en unos minutos:
            puede ser una actualización reciente del sistema.
          </p>
          {error.digest ? (
            <p className="font-mono text-xs opacity-70">Código: {error.digest}</p>
          ) : null}
        </AlertDescription>
      </Alert>
      <Button onClick={reset} variant="cta" className="rounded-full">
        Reintentar
      </Button>
    </div>
  );
}
