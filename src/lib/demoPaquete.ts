/**
 * Demos por prospecto en el sitio de demos (solo con NEXT_PUBLIC_DEMO_MODE=1).
 *
 * AxOps publica un "paquete" por demo en su tabla `demos_publicados` (proyecto Supabase de AxOps). Este sitio lo lee en el servidor al abrir
 * /d/<clave>, con una llave secreta que solo vive en el servidor (variables DEMOS_SUPABASE_URL y DEMOS_SUPABASE_SECRET_KEY; a propósito NO
 * empiezan con NEXT_PUBLIC_, así que la app sigue guardando los pedidos en el navegador y no toca esa base para nada más).
 *
 * El formato (v: 1) es un contrato con AxOps (lib/demoPublicar.ts). Todo lo que llega se valida y se recorta: lo que no cumple se descarta.
 */
import { hexValido } from '@/lib/brand'
import { GIROS } from '@/lib/giros'

export type GiroDemo = (typeof GIROS)[number]['id']

export interface PaqueteDemo {
  v: 1
  nombre: string
  /** Giro en el que abre el demo del prospecto (las demás partes del paquete no cambian). Sin él: el de alitas de la raíz. */
  giro: GiroDemo
  /** #RRGGBB */
  color: string
  /** data URL de una imagen PNG/JPEG/WebP */
  logo: string
  historia: string
  ficha: { vende: string; direccion: string; horario: string }
  fotos: { url: string; descripcion: string }[]
}

export const COOKIE_DEMO = 'ax_demo'

/** Ruta del demo de cada giro (la del giro de alitas es la raíz). */
export const rutaDeGiro = (giro: GiroDemo): string => GIROS.find(g => g.id === giro)?.ruta ?? '/'
const giroValido = (v: unknown): GiroDemo => GIROS.find(g => g.id === v)?.id ?? 'vaquero'
const MAX_LOGO_BYTES = 400_000
const MAX_FOTOS = 6

const texto = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
const obj = (v: unknown): Record<string, unknown> => (v && typeof v === 'object' ? (v as Record<string, unknown>) : {})

/** La clave de la liga: larga y al azar; cualquier otra cosa se rechaza sin consultar nada. */
export const claveValida = (s: unknown): s is string => typeof s === 'string' && /^[a-z0-9]{12,40}$/.test(s)

/** Logo válido: PNG/JPEG/WebP en data URL y de tamaño razonable. (SVG no: podría traer scripts.) */
export function logoValido(dataUrl: string): boolean {
  const m = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(dataUrl)
  return !!m && Math.floor((m[2].length * 3) / 4) <= MAX_LOGO_BYTES
}

/** Convierte lo que llegó de la base en un paquete seguro, o null si no sirve (formato, color o logo inválidos). */
export function sanearPaquete(raw: unknown): PaqueteDemo | null {
  const r = obj(raw)
  if (r.v !== 1) return null
  const nombre = texto(r.nombre, 80)
  const color = hexValido(typeof r.color === 'string' ? r.color : null)
  const logo = typeof r.logo === 'string' ? r.logo.trim() : ''
  if (!nombre || !color || !logoValido(logo)) return null
  const f = obj(r.ficha)
  const fotos = (Array.isArray(r.fotos) ? r.fotos : [])
    .map(x => ({ url: texto(obj(x).url, 600), descripcion: texto(obj(x).descripcion, 160) }))
    .filter(x => /^https:\/\/[^\s"'<>]+$/i.test(x.url))
    .slice(0, MAX_FOTOS)
  return {
    v: 1,
    giro: giroValido(r.giro),
    nombre,
    color,
    logo,
    historia: texto(r.historia, 700),
    ficha: { vende: texto(f.vende, 240), direccion: texto(f.direccion, 240), horario: texto(f.horario, 240) },
    fotos,
  }
}

export type LecturaDemo =
  | { estado: 'ok'; paquete: PaqueteDemo; abiertoVeces: number }
  | { estado: 'no_existe' }
  /** Sin configurar, sin conexión o respuesta inesperada: no se muestra nada, pero no es "no existe". */
  | { estado: 'error' }

function conexion(): { url: string; llave: string } | null {
  const url = (process.env.DEMOS_SUPABASE_URL ?? '').trim().replace(/\/$/, '')
  const llave = (process.env.DEMOS_SUPABASE_SECRET_KEY ?? '').trim()
  return /^https?:\/\/[^\s/]+/.test(url) && llave ? { url, llave } : null
}
const cabeceras = (llave: string) => ({ apikey: llave, Authorization: `Bearer ${llave}`, 'Content-Type': 'application/json' })

/**
 * Sitio de producción de los demos. Los giros (/g/<giro>) son otros despliegues del mismo sitio y NO reciben la llave secreta
 * (solo existe en producción): leen el paquete preguntándole a la raíz, que sí la tiene (ruta /api/demo/paquete/<clave>).
 */
const ORIGEN_DEMOS = () => (process.env.DEMOS_ORIGEN ?? 'https://ax-demos-axrobles.netlify.app').trim().replace(/\/$/, '')

async function leerPorOrigen(clave: string): Promise<LecturaDemo> {
  try {
    const origen = ORIGEN_DEMOS()
    if (!/^(https:\/\/[^\s/]+|http:\/\/(localhost|127\.0\.0\.1)(:\d+)?)$/.test(origen)) return { estado: 'error' } // https; http solo en tu propia máquina (pruebas locales)
    const res = await fetch(`${origen}/api/demo/paquete/${clave}`, { cache: 'no-store' })
    if (res.status === 404) return { estado: 'no_existe' }
    if (!res.ok) return { estado: 'error' }
    const paquete = sanearPaquete(((await res.json()) as { paquete?: unknown })?.paquete)
    return paquete ? { estado: 'ok', paquete, abiertoVeces: 0 } : { estado: 'no_existe' }
  } catch {
    return { estado: 'error' }
  }
}

/** Lee un demo vigente (activo y no vencido). Sin la llave secreta (despliegues de giro) lo pide a la raíz del sitio de demos. */
export async function leerPaquete(clave: string, ahora?: Date): Promise<LecturaDemo> {
  const c = conexion()
  if (!claveValida(clave)) return { estado: c ? 'no_existe' : 'error' }
  if (!c) return leerPorOrigen(clave)
  return leerPaqueteLocal(clave, c, ahora)
}

/** Lee directo de la base de AxOps (solo donde está la llave secreta). */
export async function leerPaqueteLocal(clave: string, c = conexion(), ahora?: Date): Promise<LecturaDemo> {
  if (!c || !claveValida(clave)) return { estado: c ? 'no_existe' : 'error' }
  try {
    const q = `clave=eq.${clave}&activo=eq.true&expira=gt.${encodeURIComponent((ahora ?? new Date()).toISOString())}&select=paquete,abierto_veces&limit=1`
    const res = await fetch(`${c.url}/rest/v1/demos_publicados?${q}`, { headers: cabeceras(c.llave), cache: 'no-store' })
    if (!res.ok) return { estado: 'error' }
    const filas = (await res.json()) as { paquete: unknown; abierto_veces?: number }[]
    if (!Array.isArray(filas) || !filas.length) return { estado: 'no_existe' }
    const paquete = sanearPaquete(filas[0].paquete)
    return paquete ? { estado: 'ok', paquete, abiertoVeces: Number(filas[0].abierto_veces ?? 0) } : { estado: 'no_existe' }
  } catch {
    return { estado: 'error' }
  }
}

/** Cuenta la apertura de la liga (para que AxOps muestre cuántas veces se abrió). No es crítico: si falla, no pasa nada. */
export async function registrarApertura(clave: string, veces: number, ahora: Date = new Date()): Promise<void> {
  const c = conexion()
  if (!c || !claveValida(clave)) return
  try {
    await fetch(`${c.url}/rest/v1/demos_publicados?clave=eq.${clave}`, {
      method: 'PATCH',
      headers: { ...cabeceras(c.llave), Prefer: 'return=minimal' },
      body: JSON.stringify({ abierto_veces: veces + 1, abierto_ultimo: ahora.toISOString() }),
      cache: 'no-store',
    })
  } catch { /* no crítico */ }
}

/** Bytes de la imagen del logo de un paquete (para servirla como imagen normal). */
export function logoComoImagen(paquete: PaqueteDemo): { tipo: string; bytes: Buffer } | null {
  const m = /^data:(image\/(?:png|jpeg|webp));base64,(.+)$/.exec(paquete.logo)
  return m ? { tipo: m[1], bytes: Buffer.from(m[2], 'base64') } : null
}
