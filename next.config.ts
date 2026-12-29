import type { NextConfig } from "next";
import { existsSync } from "node:fs";
import { SOLO_JOYAS, reglasSoloJoyas } from "./src/lib/soloJoyas";

/**
 * Pieles del demo (solo con NEXT_PUBLIC_DEMO_MODE=1 y DEMO_SKIN=brasa|grano|dulce|jukino|petacon|monchoso|base): reemplazan en
 * tiempo de build los datos del negocio por los de src/data/skins/<piel>/. Sin DEMO_SKIN (o con
 * "vaquero") el sitio usa los datos de src/data. El sitio real nunca define estas variables.
 */
// En modo demo la piel por defecto es "vaquero" (menú con fotos de muestra); el sitio real nunca entra aquí.
const SKIN = process.env.NEXT_PUBLIC_DEMO_MODE === "1" ? (process.env.DEMO_SKIN || "vaquero") : undefined;
// Giros bajo un prefijo (p. ej. DEMO_BASEPATH=/g/brasa): así varios giros conviven en el mismo sitio de demos.
const BASE_PATH = process.env.NEXT_PUBLIC_DEMO_MODE === "1" ? process.env.DEMO_BASEPATH || "" : "";
const SKIN_FILES = ["menu", "business", "orders", "upsell", "topBanner", "announcements", "brand"];
// "vaquero" (el demo de alitas) solo cambia el menú: fotos de muestra; el resto son los datos reales del local
// Los giros con negocio propio (jukino, petacon, monchoso) traen además su horario real (hours.json); los de muestra usan el del sitio.
const aliasFiles = SKIN === "vaquero" ? ["menu"] : [...SKIN_FILES, ...(existsSync(`./src/data/skins/${SKIN}/hours.json`) ? ["hours"] : [])];
const skinAliases: Record<string, string> = SKIN
  ? Object.fromEntries(aliasFiles.map(f => [`@/data/${f}.json`, `./src/data/skins/${SKIN}/${f}.json`]))
  : {};

const nextConfig: NextConfig = {
  ...(BASE_PATH ? { basePath: BASE_PATH } : {}),
  // Lo que el código del navegador necesita saber del giro y del prefijo (ver src/lib/basePath.ts)
  env: { NEXT_PUBLIC_BASE_PATH: BASE_PATH, NEXT_PUBLIC_DEMO_SKIN: SKIN && SKIN !== "vaquero" ? SKIN : "" },
  // Solo para correr varios demos en local a la vez (cada uno con su carpeta de build)
  ...(process.env.DEMO_DISTDIR ? { distDir: process.env.DEMO_DISTDIR } : {}),
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Solo en el despliegue aparte de Ax Joyas (NEXT_PUBLIC_SOLO_JOYAS=1): la portada es la tienda y las rutas de restaurante regresan a ella.
  async rewrites() { return SOLO_JOYAS ? { beforeFiles: reglasSoloJoyas().reescrituras, afterFiles: [], fallback: [] } : [] },
  async redirects() { return SOLO_JOYAS ? reglasSoloJoyas().redirecciones : [] },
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
    }, {
      // El comparador de estilos (solo sitio de demos) muestra /previa dentro de /previa/comparar, del mismo sitio: solo ahí se permite el marco.
      source: '/previa/:path*',
      headers: [{ key: 'X-Frame-Options', value: 'SAMEORIGIN' }],
    }, {
      source: '/previa',
      headers: [{ key: 'X-Frame-Options', value: 'SAMEORIGIN' }],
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
