import Link from "next/link";

import { SumaLogo, SUMA_LOGO_DOCUMENT_CLASS } from "@/components/brand/SumaLogo";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-5 px-4 py-16 text-center">
      <SumaLogo markClassName={SUMA_LOGO_DOCUMENT_CLASS} />
      <div className="space-y-2">
        <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
          No encontramos esta página
        </h1>
        <p className="text-sm text-muted-foreground">
          Puede que el enlace haya cambiado o que la dirección tenga un error.
        </p>
      </div>
      <Link href="/" className={cn(buttonVariants({ variant: "cta" }), "rounded-full")}>
        Volver al inicio →
      </Link>
    </main>
  );
}
