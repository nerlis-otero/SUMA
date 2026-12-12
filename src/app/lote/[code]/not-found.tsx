import Link from "next/link";

import { SumaLogo, SUMA_LOGO_DOCUMENT_CLASS } from "@/components/brand/SumaLogo";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function LotNotFound() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-5 px-4 py-16 text-center">
      <SumaLogo markClassName={SUMA_LOGO_DOCUMENT_CLASS} />
      <div className="space-y-2">
        <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
          No encontramos ese lote
        </h1>
        <p className="text-sm text-muted-foreground">
          Revisa el código del QR e intenta de nuevo. Si el problema sigue, el lote puede no estar registrado todavía.
        </p>
      </div>
      <Link href="/" className={cn(buttonVariants({ variant: "cta" }), "rounded-full")}>
        Volver al inicio →
      </Link>
    </main>
  );
}
