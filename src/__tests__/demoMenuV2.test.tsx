import { describe, expect, it } from 'vitest'
import { sanearMenu, sanearPaquete } from '@/lib/demoPaquete'
import { priceOrder, PricingError } from '@/lib/pricing'
import { pedidosDeEjemploConMenu } from '@/lib/orders/seed'
import { pickUpsell } from '@/components/checkout/Upsell'
import { fijarCatalogoActivo, hayCatalogoDemo } from '@/lib/catalogoActivo'
import ordersData from '@/data/orders.json'
import type { Order } from '@/types/order'

const PNG = 'data:image/png;base64,' + Buffer.alloc(900, 7).toString('base64')

const menuBueno = () => ({
  categories: [{ id: 'todos', label: 'Todos', emoji: '🍽️' }, { id: 'rollos', label: 'Rollos', emoji: '🍣' }, { id: 'vacia', label: 'Vacía', emoji: '🥤' }],
  variants: { salsa: { label: 'Salsa', required: true, multi: false, options: [{ id: 'bbq', label: 'BBQ', price: 0 }, { id: 'bufalo', label: 'Búfalo', price: 5 }] } },
  products: [
    { id: 'rollo-uno', categoryId: 'rollos', name: 'Rollo uno', description: 'Relleno de res.', price: 139, available: true, featured: true, variantGroups: [], image: '/images/muestra/sushi-empanizado.webp' },
    { id: 'alitas-6', categoryId: 'rollos', name: 'Alitas 6 pzas', description: '', price: 149, available: true, featured: false, variantGroups: ['salsa'], image: 'https://xyz.supabase.co/storage/v1/object/public/demo-fotos/a.webp' },
    { id: 'te', categoryId: 'rollos', name: 'Té frío', description: '', price: 20, available: true, featured: false, variantGroups: [], image: null },
  ],
})
const paquete = (o: Record<string, unknown> = {}) => ({
  v: 2, nombre: 'Monchoso Roll', color: '#FF8A0A', logo: PNG, historia: 'Sushi culichi.', ficha: { vende: 'Sushi', direccion: '', horario: '' }, fotos: [], menu: menuBueno(), ...o,
})

describe('paquete v2: menú propio', () => {
  it('un paquete v2 válido abre en el giro base y trae su menú', () => {
    const p = sanearPaquete(paquete())!
    expect(p.v).toBe(2)
    expect(p.giro).toBe('base')
    expect(p.menu!.products.map(x => x.id)).toEqual(['rollo-uno', 'alitas-6', 'te'])
  })

  it('el giro que mande el paquete no cambia la piel de un menú propio', () => {
    expect(sanearPaquete(paquete({ giro: 'brasa' }))!.giro).toBe('base')
  })

  it('un paquete v2 sin platillos válidos NO se muestra (no se mezcla con un menú de muestra)', () => {
    expect(sanearPaquete(paquete({ menu: { categories: [], variants: {}, products: [] } }))).toBeNull()
    expect(sanearPaquete(paquete({ menu: null }))).toBeNull()
  })

  it('menuParcial viaja solo en un v2 con menú válido', () => {
    expect(sanearPaquete(paquete({ menuParcial: true }))!.menuParcial).toBe(true)
    expect(sanearPaquete(paquete())!.menuParcial).toBeUndefined()
    expect(sanearPaquete(paquete({ v: 1, menu: undefined, giro: 'grano', menuParcial: true }))!.menuParcial).toBeUndefined()
  })

  it('el paquete v1 sigue funcionando igual (sin menú)', () => {
    const p = sanearPaquete(paquete({ v: 1, menu: undefined, giro: 'grano' }))!
    expect(p.v).toBe(1); expect(p.giro).toBe('grano'); expect(p.menu).toBeUndefined()
  })

  it('descarta platillos inválidos: sin precio, precio absurdo, categoría desconocida, id repetido o fotos peligrosas', () => {
    const m = menuBueno()
    m.products.push(
      { ...m.products[0], id: 'sin-precio', price: undefined as unknown as number },
      { ...m.products[0], id: 'caro', price: 99999 },
      { ...m.products[0], id: 'decimal', price: 10.5 },
      { ...m.products[0], id: 'sin-cat', categoryId: 'no-existe' },
      { ...m.products[0], id: 'rollo-uno' },
      { ...m.products[0], id: 'ID Malo' },
      { ...m.products[0], id: 'foto-js', image: 'javascript:alert(1)' },
      { ...m.products[0], id: 'foto-data', image: 'data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=' },
      { ...m.products[0], id: 'foto-http', image: 'http://x.mx/a.jpg' },
    )
    const out = sanearMenu(m)!
    expect(out.products.map(p => p.id)).toEqual(['rollo-uno', 'alitas-6', 'te', 'foto-js', 'foto-data', 'foto-http'])
    for (const id of ['foto-js', 'foto-data', 'foto-http']) expect(out.products.find(p => p.id === id)!.image).toBeNull()
  })

  it('quita categorías sin platillos, agrega "Todos" y recorta cantidades', () => {
    const out = sanearMenu({ ...menuBueno(), categories: menuBueno().categories.filter(c => c.id !== 'todos') })!
    expect(out.categories.map(c => c.id)).toEqual(['todos', 'rollos'])
    const grande = menuBueno(); grande.products = Array.from({ length: 300 }, (_, i) => ({ ...menuBueno().products[0], id: `p-${i}` }))
    expect(sanearMenu(grande)!.products).toHaveLength(120)
  })

  it('los grupos de opciones: solo ids válidos y con opciones; un producto no puede apuntar a un grupo que no existe', () => {
    const m = menuBueno()
    ;(m.variants as Record<string, unknown>)['vacio'] = { label: 'Vacío', required: true, options: [] }
    m.products[0].variantGroups = ['salsa', 'vacio', 'fantasma']
    const out = sanearMenu(m)!
    expect(Object.keys(out.variants)).toEqual(['salsa'])
    expect(out.products[0].variantGroups).toEqual(['salsa'])
  })
})

describe('precios y pedidos de ejemplo con el menú del demo', () => {
  const menu = sanearMenu(menuBueno())!

  it('cotiza con los platillos y opciones del demo (no los de la piel)', () => {
    const r = priceOrder([{ productId: 'alitas-6', quantity: 2, selectedVariants: { salsa: 'bufalo' } }], 'pickup', menu.products, null, undefined, menu.variants)
    expect(r.subtotal).toBe((149 + 5) * 2)
  })

  it('rechaza un platillo de otro menú y exige las opciones obligatorias del demo', () => {
    expect(() => priceOrder([{ productId: 'espresso', quantity: 1, selectedVariants: {} }], 'pickup', menu.products, null, undefined, menu.variants)).toThrow(PricingError)
    expect(() => priceOrder([{ productId: 'alitas-6', quantity: 1, selectedVariants: {} }], 'pickup', menu.products, null, undefined, menu.variants)).toThrow(/Falta elegir Salsa/)
  })

  it('pedidos de ejemplo: platillos y totales salen del menú del demo', () => {
    const pedidos = pedidosDeEjemploConMenu(menu, ordersData.orders as Order[])
    expect(pedidos).toHaveLength(ordersData.orders.length)
    for (const o of pedidos) {
      expect(o.items.length).toBeGreaterThan(0)
      for (const it of o.items) expect(menu.products.some(p => p.id === it.productId && p.price === it.unitPrice)).toBe(true)
      expect(o.total).toBe(o.subtotal + o.deliveryFee)
    }
  })

  it('sugerencias de "¿te falta algo?" con un menú propio: baratos y sin opciones obligatorias', () => {
    expect(pickUpsell([], menu.products, menu).map(p => p.id)).toEqual(['te', 'rollo-uno'])
    fijarCatalogoActivo(menu)
    try { expect(hayCatalogoDemo()).toBe(true) } finally { fijarCatalogoActivo(null) }
    expect(hayCatalogoDemo()).toBe(false)
  })
})
