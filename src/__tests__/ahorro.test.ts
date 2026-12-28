import { describe, expect, it } from 'vitest'
import { COMISION_APPS_PCT, resumenSemanal, semanaCompleta, tarifaMercadoPago, textoAviso, textoCompartir } from '@/lib/orders/ahorro'
import type { Order } from '@/types/order'

// Lunes 2026-12-28 10:00 en Guadalajara (UTC-6) → la semana completa anterior es del 21 al 27 de diciembre.
const AHORA = Date.UTC(2026, 11, 28, 16, 0)
const semana = semanaCompleta(AHORA)
const dia = (d: number, h = 14) => new Date(Date.UTC(2026, 11, d, h + 6)).toISOString()
const pedido = (id: string, createdAt: string, subtotal: number, extra: Partial<Order> = {}): Order => ({
  id, createdAt, updatedAt: createdAt, status: 'delivered', deliveryMethod: 'pickup', customer: { name: 'x', phone: '', notes: '' },
  items: [{ productId: 'a', name: 'Alitas', quantity: 1, unitPrice: subtotal, variants: {}, subtotal }], subtotal, deliveryFee: 0, total: subtotal, ...extra,
})

describe('semana completa', () => {
  it('lunes 00:00 a domingo 23:59 en la zona del negocio', () => {
    expect(semana.etiqueta).toBe('21 dic al 27 dic'); expect(semana.fin - semana.inicio).toBe(7 * 86_400_000)
    expect(new Date(semana.inicio).toISOString()).toBe('2026-12-21T06:00:00.000Z'); expect(new Date(semana.fin).toISOString()).toBe('2026-12-28T06:00:00.000Z')
  })
  it('un domingo por la noche todavía cuenta la semana anterior, no la que termina', () => {
    const domingoNoche = Date.UTC(2026, 11, 28, 4, 0) // domingo 27 22:00 en Guadalajara
    expect(new Date(semanaCompleta(domingoNoche).inicio).toISOString()).toBe('2026-12-14T06:00:00.000Z')
  })
})

describe('resumen semanal de ahorro', () => {
  const pedidos = [
    pedido('1', dia(22), 200), pedido('2', dia(23), 300), pedido('3', dia(27, 20), 500),
    pedido('4', dia(24), 400, { status: 'cancelled' }), pedido('5', dia(25), 250, { refundedAt: dia(25, 15) }),
    pedido('6', dia(28, 9), 999),                    // lunes de hoy: no es de la semana
    pedido('7', dia(16), 500),                       // semana anterior
  ]
  const r = resumenSemanal(pedidos, semana)
  it('solo cuenta ventas de la semana (sin canceladas, reembolsadas ni de otras semanas)', () => {
    expect(r.pedidos).toBe(3); expect(r.ventas).toBe(1000); expect(r.ticketPromedio).toBe(333); expect(r.comisionPct).toBe(COMISION_APPS_PCT)
  })
  it('ahorro = comisión que habría cobrado una app − tarifa de Mercado Pago', () => {
    expect(r.comisionApps).toBe(250)                                        // 25% de 1,000
    const tarifa = tarifaMercadoPago(200) + tarifaMercadoPago(300) + tarifaMercadoPago(500)
    expect(r.tarifaMp).toBe(Math.round(tarifa)); expect(r.ahorro).toBe(Math.round(250 - tarifa)); expect(r.ahorro).toBeGreaterThan(0)
  })
  it('compara con la semana anterior y nombra el platillo más pedido', () => { expect(r.ventasSemanaAnterior).toBe(500); expect(r.cambioVentas).toBe(1); expect(r.platilloTop).toBe('Alitas') })
  it('el descuento reduce la base de la comisión; con comisión 0 no hay ahorro; el tope es 60%', () => {
    const conDesc = resumenSemanal([pedido('1', dia(22), 200, { discount: 100 })], semana)
    expect(conDesc.comisionApps).toBe(25)
    expect(resumenSemanal(pedidos, semana, 0).ahorro).toBe(0); expect(resumenSemanal(pedidos, semana, 500).comisionPct).toBe(60)
  })
  it('sin pedidos todo es cero y no hay cambio que comparar', () => {
    const v = resumenSemanal([], semana); expect([v.pedidos, v.ventas, v.ahorro, v.cambioVentas, v.platilloTop]).toEqual([0, 0, 0, null, null])
  })
  it('los textos son cortos, dicen "estimado" y llevan las cifras', () => {
    const a = textoAviso(r); expect(a.title).toBe('Tu resumen de la semana'); expect(a.body).toContain('3 pedidos'); expect(a.body).toContain('$1,000'); expect(a.body).toMatch(/ahorro estimado/); expect(a.body.length).toBeLessThan(110)
    expect(textoCompartir(r, 'Los Jates')).toContain('Los Jates'); expect(textoCompartir(r, 'Los Jates')).toContain('21 dic al 27 dic')
  })
})
