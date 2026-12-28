import { describe, expect, it } from 'vitest'
import { ANCHO_TICKET, armarTicket, envolver } from '@/lib/ticket'
import type { Order } from '@/types/order'

const pedido = (o: Partial<Order> = {}): Order => ({
  id: 'A12', createdAt: '2026-12-28T20:35:00Z', updatedAt: '', status: 'pending', deliveryMethod: 'delivery',
  customer: { name: 'María López', phone: '3312345678', address: 'Av. Vallarta 1234, Col. Americana, Guadalajara', notes: 'Sin cebolla, por favor. Tocar el timbre dos veces.' },
  items: [
    { productId: 'a', name: 'Alitas 6 pzas', quantity: 2, unitPrice: 100, variants: { salsa: 'Búfalo', extra: 'Queso, Tocino' }, subtotal: 280 },
    { productId: 'b', name: 'Papas con queso y tocino extra grandes', quantity: 1, unitPrice: 85, variants: {}, subtotal: 85 },
  ],
  subtotal: 365, deliveryFee: 45, discount: 20, promoName: 'PIDEDIRECTO', total: 390, ...o,
})

describe('ticket del pedido', () => {
  const t = armarTicket(pedido(), 'Los Jates').split('\n')
  it('nunca pasa del ancho del papel', () => { for (const l of t) expect(l.length, l).toBeLessThanOrEqual(ANCHO_TICKET) })
  it('trae folio, tipo, cliente, domicilio, platillos con sus opciones, totales y notas', () => {
    const x = t.join('\n')
    for (const p of ['LOS JATES', 'PEDIDO A12', 'DOMICILIO', 'Cliente: María López', 'Tel: 3312345678', 'Entregar en: Av. Vallarta 1234', '2 x Alitas 6 pzas', '+ Búfalo', '+ Queso, Tocino', 'Envío', 'Descuento (PIDEDIRECTO)', 'TOTAL', 'NOTAS:', 'Sin cebolla', 'Gracias']) expect(x).toContain(p)
    expect(t.find(l => l.startsWith('TOTAL'))!.endsWith('$390')).toBe(true); expect(x).toContain('-$20')
  })
  it('el nombre largo de un platillo no rompe el renglón del precio', () => {
    const l = t.find(l => l.includes('Papas'))!; expect(l.endsWith('$85')).toBe(true); expect(l.length).toBe(ANCHO_TICKET)
  })
  it('en mesa pone el número y no pone domicilio; sin descuento ni envío no los imprime', () => {
    const m = armarTicket(pedido({ deliveryMethod: 'table', customer: { name: 'Ana', phone: '', notes: '', tableNumber: '7' }, deliveryFee: 0, discount: 0 }), 'X')
    expect(m).toContain('MESA\nMesa 7'); expect(m).not.toContain('Entregar'); expect(m).not.toContain('Envío'); expect(m).not.toContain('Descuento')
  })
  it('envolver respeta palabras y sangría', () => { expect(envolver('uno dos tres cuatro', 10, '> ')).toEqual(['> uno dos', '> tres', '> cuatro']) })
})
