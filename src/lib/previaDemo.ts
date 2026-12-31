/**
 * Vista previa de un demo SIN publicarlo: AxOps arma el paquete, lo comprime (gzip) y lo manda en el FRAGMENTO de la dirección (#p=...), que el navegador
 * nunca envía a ningún servidor. La página /previa lo lee, lo valida con sanearPaquete (igual que un demo publicado) y lo dibuja en tu propio navegador.
 * Nada se guarda en la nube y la liga no sirve para nadie más (no hay clave ni registro).
 */
import { sanearPaquete, sanearServicios, sanearTienda, FONDOS_TIENDA, TEMAS_SERVICIOS, type PaqueteDemo, type PaqueteServicios, type PaqueteTienda } from '@/lib/demoPaquete'
import { estiloValido } from '@/lib/estilos'

/** Tope de lo que se descomprime (el paquete real pesa unos cientos de KB como mucho). */
const MAX_BYTES = 6_000_000

function deBase64Url(s: string): Uint8Array {
  const b = s.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(s.length / 4) * 4, '=')
  const bin = atob(b), out = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
  return out
}

async function gunzip(bytes: Uint8Array): Promise<string> {
  const stream = new Blob([bytes as BlobPart]).stream().pipeThrough(new DecompressionStream('gzip'))
  const reader = stream.getReader(), partes: Uint8Array[] = []
  let total = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    total += value.length
    if (total > MAX_BYTES) { await reader.cancel(); throw new Error('demasiado grande') }
    partes.push(value)
  }
  const todo = new Uint8Array(total); let o = 0
  for (const p of partes) { todo.set(p, o); o += p.length }
  return new TextDecoder().decode(todo)
}

/** Partes del hash: #p=<paquete>[&e=<estilo que se fuerza>][&s=<estilo sugerido, solo para rotular el comparador>]. */
export function partesDeHash(hash: string): { p: string; e: ReturnType<typeof estiloValido>; s: ReturnType<typeof estiloValido> } | null {
  const q = new URLSearchParams(hash.replace(/^#/, ''))
  const p = q.get('p') ?? ''
  if (!/^[A-Za-z0-9_-]+$/.test(p)) return null
  return { p, e: estiloValido(q.get('e')), s: estiloValido(q.get('s')) }
}

/** Lee el hash y devuelve el paquete ya validado (con el estilo forzado de &e= si viene), o null si no sirve. */
export async function paqueteDeHash(hash: string): Promise<PaqueteDemo | null> {
  const h = partesDeHash(hash)
  if (!h) return null
  try {
    const paquete = sanearPaquete(JSON.parse(await gunzip(deBase64Url(h.p))))
    return paquete && h.e ? { ...paquete, estilo: h.e } : paquete
  } catch { return null }
}

/** Partes del hash para tiendas y páginas de servicios: #p=<paquete>[&e=<fondo o tema que se fuerza>][&s=<sugerido, solo para rotular el comparador>]. */
function partesLibres(hash: string, validos: readonly string[]): { p: string; e: string | null; s: string | null } | null {
  const q = new URLSearchParams(hash.replace(/^#/, ''))
  const p = q.get('p') ?? ''
  if (!/^[A-Za-z0-9_-]+$/.test(p)) return null
  const ok = (v: string | null) => (v && validos.includes(v) ? v : null)
  return { p, e: ok(q.get('e')), s: ok(q.get('s')) }
}
export const partesDeHashTienda = (hash: string) => partesLibres(hash, FONDOS_TIENDA)
export const partesDeHashServicios = (hash: string) => partesLibres(hash, TEMAS_SERVICIOS)

async function crudoDeHash(p: string): Promise<unknown> { return JSON.parse(await gunzip(deBase64Url(p))) }

/** Paquete de tienda de la vista previa, validado como uno publicado; el fondo de &e= manda sobre el del paquete. */
export async function tiendaDeHash(hash: string): Promise<PaqueteTienda | null> {
  const h = partesDeHashTienda(hash)
  if (!h) return null
  try { const t = sanearTienda(await crudoDeHash(h.p)); return t && h.e ? { ...t, fondo: h.e as PaqueteTienda['fondo'] } : t } catch { return null }
}
/** Paquete de servicios de la vista previa, validado como uno publicado; el tema de &e= manda sobre el del paquete. */
export async function serviciosDeHash(hash: string): Promise<PaqueteServicios | null> {
  const h = partesDeHashServicios(hash)
  if (!h) return null
  try {
    const t = sanearServicios(await crudoDeHash(h.p))
    if (!t || !h.e) return t
    const { tema: _antes, ...sin } = t; void _antes
    return h.e === 'carbon' ? sin : { ...sin, tema: h.e as PaqueteServicios['tema'] }
  } catch { return null }
}
