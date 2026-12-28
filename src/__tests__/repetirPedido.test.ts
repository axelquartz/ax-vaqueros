import { describe, expect, it } from 'vitest'
import { repetirPedido } from '@/lib/repetirPedido'
import type { SavedOrder } from '@/lib/orderHistory'
import type { MenuData } from '@/types/menu'

const menu: MenuData = {
  categories: [{ id: 'todos', label: 'Todos', emoji: '' }],
  variants: {
    salsa: { label: 'Salsa', required: true, options: [{ id: 'bbq', label: 'BBQ', price: 0 }, { id: 'bufalo', label: 'Búfalo', price: 5 }] },
    extra: { label: 'Extras', required: false, multi: true, options: [{ id: 'queso', label: 'Queso', price: 15 }, { id: 'tocino', label: 'Tocino', price: 20 }] },
  },
  products: [
    { id: 'alitas', categoryId: 'c', name: 'Alitas 6 pzas', description: '', price: 100, available: true, featured: false, variantGroups: ['salsa', 'extra'], image: null },
    { id: 'papas', categoryId: 'c', name: 'Papas', description: '', price: 50, available: true, featured: false, variantGroups: [], image: null },
    { id: 'agotado', categoryId: 'c', name: 'Postre', description: '', price: 40, available: false, featured: false, variantGroups: [], image: null },
  ],
}
const pedido = (items: SavedOrder['items']): SavedOrder => ({ folio: 'A1', timestamp: '2026-12-01T00:00:00Z', total: 0, deliveryMethod: 'pickup', itemCount: 0, items })

describe('repetir pedido', () => {
  it('usa el menú y los precios de hoy, con las mismas opciones (por id en pedidos nuevos)', () => {
    const r = repetirPedido(pedido([{ name: 'Alitas viejas', quantity: 2, subtotal: 1, variants: {}, productId: 'alitas', selectedVariants: { salsa: 'bufalo', extra: 'queso,tocino' } }]), menu)
    expect(r.omitidos).toEqual([]); expect(r.lineas).toHaveLength(1)
    expect(r.lineas[0]).toMatchObject({ productId: 'alitas', name: 'Alitas 6 pzas', quantity: 2, unitPrice: 100, variantExtra: 40, subtotal: 280, selectedVariants: { salsa: 'bufalo', extra: 'queso,tocino' }, variantLabels: { salsa: 'Búfalo', extra: 'Queso, Tocino' } })
  })
  it('pedidos guardados antes: busca por nombre y por etiquetas de las opciones', () => {
    const r = repetirPedido(pedido([{ name: 'alitas 6 pzas', quantity: 1, subtotal: 1, variants: { salsa: 'BBQ', extra: 'Tocino' } }]), menu)
    expect(r.lineas[0]).toMatchObject({ productId: 'alitas', variantExtra: 20, subtotal: 120, selectedVariants: { salsa: 'bbq', extra: 'tocino' } })
  })
  it('omite lo que ya no existe, no hay hoy o perdió una opción obligatoria, y lo avisa', () => {
    const r = repetirPedido(pedido([
      { name: 'Papas', quantity: 3, subtotal: 150, variants: {} }, { name: 'Postre', quantity: 1, subtotal: 40, variants: {} }, { name: 'Platillo que ya no existe', quantity: 1, subtotal: 1, variants: {} },
      { name: 'Alitas 6 pzas', quantity: 1, subtotal: 1, variants: { salsa: 'Salsa que ya no hay' } },
    ]), menu)
    expect(r.lineas.map(l => l.productId)).toEqual(['papas']); expect(r.lineas[0].subtotal).toBe(150)
    expect(r.omitidos).toEqual(['Postre', 'Platillo que ya no existe', 'Alitas 6 pzas (cambiaron sus opciones)'])
  })
  it('un pedido sin detalle (guardado muy antes) no rompe nada', () => { expect(repetirPedido(pedido(undefined), menu)).toEqual({ lineas: [], omitidos: [] }) })
})
