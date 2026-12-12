// Layout raiz: estructura HTML comun a todas las rutas.

import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { MotionProvider } from "@/components/motion/MotionProvider";
import "./globals.css";

// Sans serif neutra para toda la interfaz. El wordmark SUMA no usa esta
// fuente: es un SVG vectorial del kit de marca (trazos, no texto).
const brandFont = Inter({
  subsets: ["latin"],
  variable: "--font-brand",
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://hackathon-econova.vercel.app",
  ),
  title: "SUMA · Reciclo y gano",
  description:
    "SUMA conecta a recicladores, comunidad costera, hoteles y comercios con empresas locales para recuperar plástico en Cartagena y convertirlo en insumo trazable.",
  icons: {
    icon: [
      { url: "/marca/favicon/favicon-16.png", sizes: "16x16", type: "image/png" },
      { url: "/marca/favicon/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/marca/favicon/android-chrome-192x192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: "/marca/favicon/apple-touch-icon.png",
  },
  openGraph: {
    title: "SUMA · Reciclo y gano",
    description:
      "Del plástico de playas y canales de Cartagena al insumo industrial trazable, con beneficio para quien recoge.",
    images: [{ url: "/images/cartagena-hero.jpg", width: 1600, alt: "Muralla costera de Cartagena junto al mar Caribe" }],
    locale: "es_CO",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`${brandFont.variable} h-full scroll-smooth antialiased`}>
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
