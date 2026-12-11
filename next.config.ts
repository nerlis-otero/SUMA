import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Las fotos de evidencia viajan en Server Actions (limite por defecto: 1 MB).
    // Vercel corta el cuerpo de la peticion en 4,5 MB, por eso las fotos se limitan a 4 MB.
    serverActions: { bodySizeLimit: "5mb" },
  },
};

export default nextConfig;
