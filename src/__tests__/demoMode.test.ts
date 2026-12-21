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
