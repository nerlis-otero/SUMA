// Layout raiz: estructura HTML comun a todas las rutas.

import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Reciclo y gano",
  description: "Plataforma para conectar a quienes participan en el reciclaje.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
