import type { NextRequest } from 'next/server'

/**
 * Límite de peticiones en memoria (ventana deslizante) por IP y ruta.
 * En serverless cada instancia tiene su propio contador: frena ráfagas y
 * abuso casual, no un ataque distribuido (para eso, el tope global de
 * borradores en la base y, si hace falta, reglas de WAF en el hosting).
 */
const hits = new Map<string, number[]>()
let lastSweep = 0

export function clientIp(req: NextRequest): string {
  return req.headers.get('x-nf-client-connection-ip')
    ?? req.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
    ?? 'unknown'
}

/** true = permitido; false = demasiadas peticiones */
export function rateLimit(req: NextRequest, name: string, max: number, windowMs: number, now = Date.now()): boolean {
  if (process.env.VITEST && !process.env.RATE_LIMIT_TEST) return true // las pruebas lo activan a propósito
  if (now - lastSweep > 60_000) {
    lastSweep = now
    for (const [k, list] of hits) if (!list.some(t => now - t < 3_600_000)) hits.delete(k)
  }
  const key = `${name}:${clientIp(req)}`
  const recent = (hits.get(key) ?? []).filter(t => now - t < windowMs)
  if (recent.length >= max) { hits.set(key, recent); return false }
  recent.push(now)
  hits.set(key, recent)
  return true
}

export const TOO_MANY = { error: 'Demasiadas solicitudes. Espera un momento e intenta de nuevo.' }
