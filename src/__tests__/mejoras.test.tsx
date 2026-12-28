import { afterEach, describe, expect, it, vi } from 'vitest'
import { NextRequest } from 'next/server'
import { ligaConOrigen } from '@/components/merchant/GuiaVisibilidad'

const req = (auth?: string) => new NextRequest('https://tienda.test/api/cron/resumen-semanal', { method: 'POST', headers: auth ? { authorization: auth } : {} })
const SECRETO = 'un-secreto-largo-de-prueba-1234567890'

describe('ruta del resumen semanal', () => {
  afterEach(() => { vi.unstubAllEnvs(); vi.resetModules() })
  it('en un sitio sin las funciones nuevas (como la tienda real de Vaquero) responde 404 aunque traiga el secreto', async () => {
    vi.stubEnv('CRON_SECRET', SECRETO)
    const { POST } = await import('@/app/api/cron/resumen-semanal/route')
    expect((await POST(req(`Bearer ${SECRETO}`))).status).toBe(404)
  })
  it('con las funciones activas exige el secreto: sin él, con uno malo o con uno corto, 401', async () => {
    vi.stubEnv('NEXT_PUBLIC_FUNCIONES_NUEVAS', '1'); vi.stubEnv('CRON_SECRET', SECRETO)
    const { POST } = await import('@/app/api/cron/resumen-semanal/route')
    for (const a of [undefined, 'Bearer otro-secreto-distinto-123456789', 'Bearer ' + SECRETO.slice(1), SECRETO.slice(0, 5)]) expect((await POST(req(a))).status, String(a)).toBe(401)
    vi.stubEnv('CRON_SECRET', 'corto'); vi.resetModules()
    const { POST: P2 } = await import('@/app/api/cron/resumen-semanal/route')
    expect((await P2(req('Bearer corto'))).status).toBe(401)
  })
  it('con el secreto correcto pero sin base de datos configurada: 503, sin romper', async () => {
    vi.stubEnv('NEXT_PUBLIC_FUNCIONES_NUEVAS', '1'); vi.stubEnv('CRON_SECRET', SECRETO); vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', ''); vi.stubEnv('SUPABASE_SECRET_KEY', '')
    const { POST } = await import('@/app/api/cron/resumen-semanal/route')
    expect((await POST(req(`Bearer ${SECRETO}`))).status).toBe(503)
  })
})

describe('guía de Google e Instagram', () => {
  it('cada liga lleva su origen, y la base no duplica la barra', () => {
    expect(ligaConOrigen('https://t.test/', 'google')).toBe('https://t.test/?utm_source=google&utm_medium=perfil')
    expect(ligaConOrigen('https://t.test/g/base', 'instagram')).toBe('https://t.test/g/base/?utm_source=instagram&utm_medium=bio')
    expect(ligaConOrigen('https://t.test', 'whatsapp')).toContain('utm_source=whatsapp')
  })
})
