import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { existsSync } from 'node:fs'
import { hexValido } from '@/lib/brand'

const SKINS = ['brasa', 'grano', 'dulce']
const read = (skin: string, f: string) => JSON.parse(readFileSync(join(process.cwd(), 'src/data/skins', skin, `${f}.json`), 'utf8'))

describe.each(SKINS)('piel del demo: %s', skin => {
  const menu = read(skin, 'menu')
  const ids = new Set<string>(menu.products.map((p: { id: string }) => p.id))

  it('menú coherente: categorías, variantes y precios válidos', () => {
    const cats = new Set(menu.categories.map((c: { id: string }) => c.id))
    expect(cats.has('todos')).toBe(true)
    expect(ids.size).toBe(menu.products.length)
    for (const p of menu.products) {
      expect(cats.has(p.categoryId), `${p.id} categoría`).toBe(true)
      expect(Number.isInteger(p.price) && p.price > 0, `${p.id} precio`).toBe(true)
      for (const g of p.variantGroups) expect(menu.variants[g], `${p.id} grupo ${g}`).toBeTruthy()
    }
  })

  it('cada foto de muestra referenciada existe en public/', () => {
    const imgs = [...menu.products.map((p: { image?: string }) => p.image), ...read(skin, 'business').gallery].filter(Boolean)
    expect(imgs.length).toBeGreaterThan(5)
    for (const f of imgs) expect(existsSync(join(process.cwd(), 'public', f)), f).toBe(true)
  })

  it('pedidos de ejemplo, upsell y marca apuntan a cosas que existen', () => {
    const orders = read(skin, 'orders')
    expect(orders.orders.length).toBeGreaterThanOrEqual(4)
    for (const o of orders.orders) {
      expect(o.total).toBe(o.subtotal + o.deliveryFee)
      for (const i of o.items) expect(ids.has(i.productId), i.productId).toBe(true)
    }
    for (const id of read(skin, 'upsell').productIds) expect(ids.has(id), id).toBe(true)
    expect(hexValido(read(skin, 'brand').color)).not.toBeNull()
    expect(read(skin, 'business').name).toBeTruthy()
  })
})

describe('etiqueta de foto de muestra', () => {
  it('solo aparece en el demo y solo sobre fotos de muestra', async () => {
    const { vi } = await import('vitest')
    const { render } = await import('@testing-library/react')
    const { createElement } = await import('react')
    vi.stubEnv('NEXT_PUBLIC_DEMO_MODE', '1'); vi.resetModules()
    const demo = await import('@/components/menu/SampleTag')
    const wrap = (src: string) => render(createElement('div', null, createElement(demo.SampleTag, { src })))
    expect(wrap('/images/muestra/espresso.webp').container.textContent).toBe('Foto de muestra')
    expect(wrap('/images/products/alitas-small.jpeg').container.textContent).toBe('')
    vi.unstubAllEnvs(); vi.resetModules()
    const real = await import('@/components/menu/SampleTag')
    expect(render(createElement('div', null, createElement(real.SampleTag, { src: '/images/muestra/espresso.webp' }))).container.textContent).toBe('')
  })
})
