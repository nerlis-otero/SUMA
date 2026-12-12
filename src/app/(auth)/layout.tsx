import Link from "next/link";

import { SumaLogo } from "@/components/brand/SumaLogo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-gradient-to-b from-[#E5F2FC] via-[#F3F9FE] to-[#E9F5DF]">
      <div
        aria-hidden="true"
        className="h-1.5 w-full bg-gradient-to-r from-[#257BC0] via-[#3B9AD9] to-[#82BE37]"
      />
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-6 px-4 py-8">
        <div className="flex flex-col items-center gap-2 text-center">
          <Link
            href="/"
            className="rounded-full bg-white px-5 py-2.5 shadow-[0_8px_24px_rgba(27,59,95,0.08)] ring-1 ring-[#D5E6F5]"
          >
            <SumaLogo markClassName="h-12 w-auto" showSubtitle />
          </Link>
        </div>
        {children}
        <p className="text-center text-xs text-muted-foreground">
          <Link href="/" className="font-medium text-[#257BC0] hover:underline">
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
