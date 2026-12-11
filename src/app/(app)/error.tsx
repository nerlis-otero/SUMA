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
        </AlertDescription>
      </Alert>
      <Button onClick={reset}>Reintentar</Button>
    </div>
  );
}
