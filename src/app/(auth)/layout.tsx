import Link from "next/link";

import { SUMA_LOGO_FEATURED_CLASS } from "@/components/brand/SumaLogo";
import { HorizontalLogoReveal } from "@/components/motion/WordmarkReveal";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-gradient-to-b from-[#E5F2FC] via-[#F3F9FE] to-[#E9F5DF]">
      <div
        aria-hidden="true"
        className="h-1.5 w-full bg-gradient-to-r from-[#257BC0] via-[#3B9AD9] to-[#82BE37]"
      />
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-6 px-4 py-8">
        <div className="flex flex-col items-center">
          <Link href="/" aria-label="SUMA — Volver al inicio">
            <HorizontalLogoReveal className={SUMA_LOGO_FEATURED_CLASS} />
          </Link>
        </div>
        {children}
        <p className="text-center text-xs text-muted-foreground">
          <Link href="/" className="font-medium text-primary hover:underline">
            ← Volver al inicio
          </Link>
        </p>
      </main>
      <footer className="py-4 text-center text-xs text-muted-foreground">
        SUMA · Economía circular del plástico · Cartagena, Colombia
      </footer>
    </div>
  );
}
