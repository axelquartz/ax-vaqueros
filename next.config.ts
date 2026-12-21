import type { NextConfig } from "next";

/**
 * Pieles del demo (solo con NEXT_PUBLIC_DEMO_MODE=1 y DEMO_SKIN=brasa|grano|dulce): reemplazan en
 * tiempo de build los datos del negocio por los de src/data/skins/<piel>/. Sin DEMO_SKIN (o con
 * "vaquero") el sitio usa los datos de src/data. El sitio real nunca define estas variables.
 */
// En modo demo la piel por defecto es "vaquero" (menú con fotos de muestra); el sitio real nunca entra aquí.
const SKIN = process.env.NEXT_PUBLIC_DEMO_MODE === "1" ? (process.env.DEMO_SKIN || "vaquero") : undefined;
const SKIN_FILES = ["menu", "business", "orders", "upsell", "topBanner", "announcements", "brand"];
// "vaquero" (el demo de alitas) solo cambia el menú: fotos de muestra; el resto son los datos reales del local
const aliasFiles = SKIN === "vaquero" ? ["menu"] : SKIN_FILES;
const skinAliases: Record<string, string> = SKIN
  ? Object.fromEntries(aliasFiles.map(f => [`@/data/${f}.json`, `./src/data/skins/${SKIN}/${f}.json`]))
  : {};

const nextConfig: NextConfig = {
  // Solo para correr varios demos en local a la vez (cada uno con su carpeta de build)
  ...(process.env.DEMO_DISTDIR ? { distDir: process.env.DEMO_DISTDIR } : {}),
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  async headers() {
    return [{
      source: '/:path*',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'X-Frame-Options', value: 'DENY' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(self), payment=(self)' },
        { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
      ],
    }]
  },
  turbopack: {
    resolveAlias: skinAliases,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
