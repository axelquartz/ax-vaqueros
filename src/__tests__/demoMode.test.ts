import { afterEach, describe, expect, it, vi } from 'vitest'

describe('modo demo', () => {
  afterEach(() => { vi.unstubAllEnvs(); vi.resetModules() })

  it('desactiva Supabase y Mercado Pago aunque haya credenciales', async () => {
    vi.stubEnv('NEXT_PUBLIC_DEMO_MODE', '1')
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://real.supabase.co')
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'sb_publishable_x')
    vi.stubEnv('SUPABASE_SECRET_KEY', 'sb_secret_x')
    vi.stubEnv('MERCADOPAGO_ACCESS_TOKEN', 'APP_USR-real')
    const cfg = await import('@/lib/supabase/config')
    const mp = await import('@/lib/mercadopago')
    expect(cfg.isSupabaseConfigured()).toBe(false)
    expect(cfg.isServerSupabaseConfigured()).toBe(false)
    expect(mp.isMercadoPagoConfigured()).toBe(false)
    await expect(mp.getPayment('1')).rejects.toThrow(/deshabilitado/)
  })

  it('sin la variable, nada cambia (sitio real)', async () => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://real.supabase.co')
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'sb_publishable_x')
    vi.stubEnv('MERCADOPAGO_ACCESS_TOKEN', 'APP_USR-real')
    const cfg = await import('@/lib/supabase/config')
    const mp = await import('@/lib/mercadopago')
    expect(cfg.isSupabaseConfigured()).toBe(true)
    expect(mp.isMercadoPagoConfigured()).toBe(true)
  })

  it('el repositorio local asigna repartidor y guarda su posición', async () => {
    vi.stubEnv('NEXT_PUBLIC_DEMO_MODE', '1')
    const { createLocalOrderRepository } = await import('@/lib/orders/repository')
    const store = new Map<string, string>()
    const storage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v) } as unknown as Storage
    const repo = createLocalOrderRepository(storage, { withHistory: false })
    const delivery = repo.list().find(o => o.deliveryMethod === 'delivery')!
    expect(delivery.riderId).toBe('demo-rider')
    await repo.assignRider!(delivery.id, null)
    expect(repo.get(delivery.id)!.riderId).toBeUndefined()
    repo.updateRider!(delivery.id, { lat: 20.7, lng: -103.4 })
    expect(repo.get(delivery.id)!.rider).toMatchObject({ lat: 20.7, lng: -103.4 })
  })
})

describe('historial del demo', () => {
  afterEach(() => { vi.unstubAllEnvs(); vi.resetModules() })

  it('trae pedidos entregados cada uno de los últimos 7 días, a domicilio y para recoger', async () => {
    vi.stubEnv('NEXT_PUBLIC_DEMO_MODE', '1')
    const { generateHistory } = await import('@/lib/orders/history')
    const now = new Date(2026, 11, 21, 12, 0).getTime() // lunes: el negocio real cierra ese día
    const orders = generateHistory(now)
    for (let d = 1; d <= 7; d++) {
      const day = new Date(now - d * 86_400_000).toDateString()
      const ofDay = orders.filter(o => new Date(o.createdAt).toDateString() === day && o.status === 'delivered')
      expect(ofDay.length, `día -${d}`).toBeGreaterThan(5)
    }
    const week = orders.filter(o => now - new Date(o.createdAt).getTime() < 7 * 86_400_000)
    expect(new Set(week.map(o => o.deliveryMethod))).toEqual(new Set(['pickup', 'table', 'delivery']))
    expect(new Set(week.flatMap(o => o.items.map(i => i.productId))).size).toBeGreaterThan(8)
  })
})
