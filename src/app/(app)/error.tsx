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
    <div className="space-y-4 p-6">
      <Alert variant="destructive">
        <AlertDescription>
          <p>Algo salió mal.</p>
          <p>{error.message}</p>
          <p className="mt-1 text-xs">Si el error persiste tras una actualización reciente, recarga la página.</p>
        </AlertDescription>
      </Alert>
      <Button onClick={reset}>Reintentar</Button>
    </div>
  );
}
