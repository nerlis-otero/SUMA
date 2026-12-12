// Layout raiz: estructura HTML comun a todas las rutas.

import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SUMA · Reciclo y gano",
  description:
    "SUMA conecta a recicladores, comunidad costera, hoteles y comercios con empresas locales para recuperar plástico en Cartagena y convertirlo en insumo trazable.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="h-full scroll-smooth antialiased">
      <body className="flex min-h-full flex-col bg-background text-foreground">
        {children}
      </body>
    </html>
  );
}
