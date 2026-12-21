/**
 * Rutas cuando el demo de un giro vive bajo un prefijo (p. ej. /g/brasa) dentro del sitio de demos.
 * Next antepone el prefijo a los enlaces (<Link>), a los archivos de /_next y a las rutas, pero NO a
 * fetch('/api/...') ni a <a href="/..."> sueltos: esos usan estas funciones. Sin prefijo no cambia nada.
 */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

/** Giro del demo ('' en el sitio real y en el demo de alitas de la raíz) */
export const DEMO_SKIN = process.env.NEXT_PUBLIC_DEMO_SKIN ?? ''

/** Anexa el prefijo a una ruta propia del sitio (API o página) */
export const withBase = (path: string) => `${BASE_PATH}${path}`

/**
 * Llave de localStorage propia de cada giro: todos los giros comparten el dominio del sitio de demos,
 * así que sin esto el panel de uno vería los pedidos del otro. El demo de la raíz conserva sus llaves.
 */
export const storageKey = (key: string) => (DEMO_SKIN ? `${key}:${DEMO_SKIN}` : key)
