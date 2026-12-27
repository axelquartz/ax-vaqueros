import { afterEach, describe, expect, it, vi } from 'vitest'

describe('prefijo por giro', () => {
  afterEach(() => { vi.unstubAllEnvs(); vi.resetModules() })

  it('sin prefijo (sitio real y demo de alitas) no cambia nada', async () => {
    const m = await import('@/lib/basePath')
    expect(m.withBase('/api/menu')).toBe('/api/menu')
    expect(m.storageKey('ax_orders_v4')).toBe('ax_orders_v4')
  })

  it('con prefijo antepone la ruta y separa el almacenamiento de cada giro', async () => {
    vi.stubEnv('NEXT_PUBLIC_BASE_PATH', '/g/brasa'); vi.stubEnv('NEXT_PUBLIC_DEMO_SKIN', 'brasa')
    const m = await import('@/lib/basePath')
    expect(m.withBase('/api/checkout/order')).toBe('/g/brasa/api/checkout/order')
    expect(m.storageKey('ax_orders_v4')).toBe('ax_orders_v4:brasa')
  })

  it('los giros de la cinta coinciden con las pieles que existen', async () => {
    const { GIROS } = await import('@/lib/giros')
    const { existsSync } = await import('node:fs')
    expect(GIROS.map(g => g.id)).toEqual(['vaquero', 'brasa', 'grano', 'dulce', 'jukino', 'petacon', 'monchoso', 'base'])
    for (const g of GIROS.filter(g => g.id !== 'vaquero')) {
      expect(g.ruta).toBe(`/g/${g.id}`)
      expect(existsSync(`src/data/skins/${g.id}/menu.json`)).toBe(true)
    }
  })
})
