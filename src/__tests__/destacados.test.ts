import { describe, expect, it } from 'vitest'
import { combos, destacados, muestraDeMenu } from '@/lib/destacados'
import type { MenuData, Product } from '@/types/menu'

const p = (id: string, categoryId: string, price: number, extra: Partial<Product> = {}): Product =>
  ({ id, categoryId, name: id, description: '', price, available: true, featured: false, variantGroups: [], image: `/images/muestra/${id}.webp`, ...extra })
const menu = (products: Product[]): MenuData => ({
  categories: [{ id: 'todos', label: 'Todos', emoji: '' }, { id: 'tacos', label: 'Tacos', emoji: '' }, { id: 'bebidas', label: 'Bebidas', emoji: '' }, { id: 'postres', label: 'Postres', emoji: '' }],
  variants: {}, products,
})
const completo = menu([p('t1', 'tacos', 90, { featured: true }), p('t2', 'tacos', 120), p('t3', 'tacos', 70), p('b1', 'bebidas', 30), p('b2', 'bebidas', 45), p('d1', 'postres', 50)])

describe('destacados', () => {
  it('usa los marcados populares por el negocio', () => {
    const m = menu([...completo.products.map(x => ({ ...x, featured: x.id === 't1' || x.id === 'd1' }))])
    expect(destacados(m).map(x => x.id).sort()).toEqual(['d1', 't1'])
  })
  it('sin marcados, la comida con foto y mayor precio primero; solo platillos reales', () => {
    const ids = new Set(completo.products.map(x => x.id))
    const r = destacados(menu(completo.products.map(x => ({ ...x, featured: false }))))
    expect(r.length).toBeGreaterThanOrEqual(2)
    expect(r.every(x => x.categoryId === 'tacos')).toBe(true) // la comida primero, aunque sea de una sola categoría
    for (const x of r) expect(ids.has(x.id)).toBe(true)
  })
  it('carta chica (menos de 6 platillos): nada', () => { expect(destacados(menu(completo.products.slice(0, 4)))).toEqual([]) })
  it('ignora lo no disponible', () => {
    expect(destacados(menu(completo.products.map(x => ({ ...x, available: false }))))).toEqual([])
  })
})

describe('combos', () => {
  it('suma exacta de precios reales, platillo + bebida o postre de la misma carta', () => {
    const r = combos(completo)
    expect(r.length).toBeGreaterThanOrEqual(2)
    for (const c of r) {
      expect(c.total).toBe(c.principal.price + c.extra.price)
      expect(['bebidas', 'postres']).toContain(c.extra.categoryId)
      expect(c.principal.categoryId).toBe('tacos')
    }
  })
  it('sin bebidas ni postres en la carta: ninguno', () => {
    expect(combos(menu(completo.products.filter(x => x.categoryId === 'tacos')))).toEqual([])
  })
  it('con un solo platillo principal no hay combinaciones sueltas', () => {
    expect(combos(menu([p('t1', 'tacos', 90), p('b1', 'bebidas', 30)]))).toEqual([])
  })
})

describe('destacados: la comida antes que las bebidas', () => {
  it('sin marcados, elige primero de las categorías de comida aunque una bebida cueste más', () => {
    const cats = [{ id: 'todos', label: 'Todos', emoji: '' }, { id: 'parrilla', label: 'Parrilla', emoji: '' }, { id: 'sopas', label: 'Sopas', emoji: '' }, { id: 'cocteles', label: 'Coctelería clásica', emoji: '' }]
    const m = { categories: cats, variants: {}, products: [p('p1', 'parrilla', 250), p('p2', 'parrilla', 180), p('s1', 'sopas', 120), p('s2', 'sopas', 100), p('c1', 'cocteles', 300), p('c2', 'cocteles', 280)] } as MenuData
    const ids = destacados(m).map(x => x.id)
    expect(ids).toEqual(['p1', 's1', 'p2', 's2']) // comida repartida entre categorías; la coctelería (c1, c2) no entra mientras haya comida
  })
})

describe('muestra del menú para el comparador', () => {
  it('prefiere la comida (marcados y de mayor precio con foto) antes que las bebidas', () => {
    const cats = [{ id: 'todos', label: 'Todos', emoji: '' }, { id: 'parrilla', label: 'Parrilla', emoji: '' }, { id: 'cocteles', label: 'Coctelería', emoji: '' }]
    const m = { categories: cats, variants: {}, products: [p('w1', 'cocteles', 400), p('p1', 'parrilla', 250), p('p2', 'parrilla', 180, { featured: true }), p('p3', 'parrilla', 120), p('p4', 'parrilla', 90), p('w2', 'cocteles', 350)] } as MenuData
    expect(muestraDeMenu(m).map(x => x.id)).toEqual(['p2', 'p1', 'p3', 'p4'])
    expect(muestraDeMenu({ ...m, products: m.products.slice(0, 2) } as MenuData, 4).map(x => x.id)).toEqual(['p1', 'w1'])
  })
})
