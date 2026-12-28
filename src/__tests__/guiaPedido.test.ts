import { describe, expect, it } from 'vitest'
import { sanearPaquete } from '@/lib/demoPaquete'
import { folioDeLaLiga } from '@/components/merchant/GuiaPedidoPanel'
import { llevaRepartidor } from '@/lib/guiaPedido'

const base = { v: 1, giro: 'base', nombre: 'Casa Prueba', color: '#aa3300', logo: 'data:image/png;base64,iVBORw0KGgo=', historia: '', ficha: {}, fotos: [] }

describe('recorrido guiado del demo', () => {
  it('solo los paquetes marcados con guiaPanel === true lo traen', () => {
    expect(sanearPaquete({ ...base, guiaPanel: true })?.guiaPanel).toBe(true)
    expect(sanearPaquete(base)?.guiaPanel).toBeUndefined()
    expect(sanearPaquete({ ...base, guiaPanel: 'true' })?.guiaPanel).toBeUndefined()
    expect(sanearPaquete({ ...base, guiaPanel: 1 })?.guiaPanel).toBeUndefined()
  })
  it('el folio de la liga solo acepta letras, números y guiones', () => {
    expect(folioDeLaLiga('?pedido=ORD-1042')).toBe('ORD-1042')
    expect(folioDeLaLiga('')).toBeNull()
    expect(folioDeLaLiga('?pedido=<script>')).toBeNull()
    expect(folioDeLaLiga('?pedido=ab')).toBeNull()
  })
  it('solo los pedidos a domicilio pasan por el repartidor', () => {
    expect(llevaRepartidor({ deliveryMethod: 'delivery' })).toBe(true)
    expect(llevaRepartidor({ deliveryMethod: 'pickup' })).toBe(false)
    expect(llevaRepartidor({ deliveryMethod: 'dine-in' })).toBe(false)
  })
})
