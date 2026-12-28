/**
 * Vista previa de un demo SIN publicarlo: AxOps arma el paquete, lo comprime (gzip) y lo manda en el FRAGMENTO de la dirección (#p=...), que el navegador
 * nunca envía a ningún servidor. La página /previa lo lee, lo valida con sanearPaquete (igual que un demo publicado) y lo dibuja en tu propio navegador.
 * Nada se guarda en la nube y la liga no sirve para nadie más (no hay clave ni registro).
 */
import { sanearPaquete, type PaqueteDemo } from '@/lib/demoPaquete'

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

/** Lee el hash (#p=<base64url de gzip de JSON>) y devuelve el paquete ya validado, o null si no sirve. */
export async function paqueteDeHash(hash: string): Promise<PaqueteDemo | null> {
  const m = /^#?p=([A-Za-z0-9_-]+)$/.exec(hash)
  if (!m) return null
  try { return sanearPaquete(JSON.parse(await gunzip(deBase64Url(m[1])))) } catch { return null }
}
