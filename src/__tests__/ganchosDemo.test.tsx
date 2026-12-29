import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { DemoProvider } from '@/lib/demoCliente'
import { sanearPaquete, type PaqueteDemo } from '@/lib/demoPaquete'
import { RecuadroValor, PasoSiguienteDemo } from '@/components/demo/RecuadroValor'
import { ahorroPorPedido, textoVencimiento, ticketTipico, valorDelDemo } from '@/lib/valorDemo'

const menu = (precios: number[], available = true) => ({ products: precios.map((price, i) => ({ id: `p${i}`, categoryId: 'c', name: `P${i}`, description: '', price, available, featured: false, variantGroups: [], image: null })) })
const base = { v: 1, giro: 'base', nombre: 'Casa Prueba', color: '#aa3300', logo: 'data:image/png;base64,iVBORw0KGgo=', historia: '', ficha: {}, fotos: [] }

describe('ticket típico y ahorro estimado', () => {
  it('el ticket es la mediana de los platillos disponibles con precio', () => {
    expect(ticketTipico(menu([100, 200, 300]))).toBe(200)
    expect(ticketTipico(menu([100, 200, 300, 400]))).toBe(250)
    expect(ticketTipico(menu([100, 200], false))).toBeNull()
    expect(ticketTipico(undefined)).toBeNull()
  })
  it('el ahorro es la comisión supuesta menos la tarifa de Mercado Pago, sin pasar de cero', () => {
    expect(ahorroPorPedido(200)).toEqual({ comision: 50, tarifa: 13, ahorro: 37 }) // (200×3.49%+4)×1.16 = 12.8
    expect(ahorroPorPedido(5).ahorro).toBe(0)
  })
})

describe('recuadro de valor según el canal', () => {
  it('apps: cifra marcada como estimada, con la comisión supuesta', () => {
    const v = valorDelDemo('apps', menu([200]))!
    expect(v.texto).toContain('$37'); expect(v.texto).toContain('Ahorro estimado'); expect(v.nota).toMatch(/Estimado/); expect(v.nota).toContain('25%')
    expect(valorDelDemo('apps', menu([200]), true)!.nota).toContain('precios de ejemplo')
  })
  it('apps sin precios o sin ahorro posible no muestra nada (no inventa)', () => {
    expect(valorDelDemo('apps', menu([]))).toBeNull(); expect(valorDelDemo('apps', undefined)).toBeNull(); expect(valorDelDemo('apps', menu([5]))).toBeNull()
  })
  it('whatsapp y sin canal tienen su mensaje y no llevan cifras', () => {
    expect(valorDelDemo('whatsapp', undefined)!.texto).toMatch(/completo/); expect(valorDelDemo('ninguno', undefined)!.titulo).toMatch(/Instagram/)
    expect(valorDelDemo('whatsapp', undefined)!.texto).not.toMatch(/\$\d/)
  })
  it('sin el dato del canal no hay recuadro', () => { expect(valorDelDemo(undefined, menu([200]))).toBeNull() })
})

describe('vencimiento de la muestra', () => {
  const ahora = Date.parse('2026-12-29T12:00:00-06:00')
  it('dice la fecha en español, hora de Guadalajara', () => {
    expect(textoVencimiento('2027-01-28T23:30:00-06:00', Date.parse('2027-01-02T12:00:00-06:00'))).toBe('Esta muestra está disponible hasta el 28 de enero')
  })
  it('agrega el año cuando no es el actual', () => { expect(textoVencimiento('2027-01-28T12:00:00-06:00', ahora)).toBe('Esta muestra está disponible hasta el 28 de enero de 2027') })
  it('usa la fecha de México aunque el ISO esté en UTC', () => { expect(textoVencimiento('2027-01-29T03:00:00Z', ahora)).toContain('28 de enero') })
  it('no muestra nada si falta, es inválida o ya venció', () => {
    expect(textoVencimiento(undefined, ahora)).toBeNull(); expect(textoVencimiento('basura', ahora)).toBeNull(); expect(textoVencimiento('2026-12-01T00:00:00Z', ahora)).toBeNull()
  })
})

describe('paquete: canal y vence', () => {
  it('solo acepta los tres canales y una fecha válida', () => {
    expect(sanearPaquete({ ...base, canal: 'apps', vence: '2027-01-28T12:00:00Z' })).toMatchObject({ canal: 'apps', vence: '2027-01-28T12:00:00Z' })
    expect(sanearPaquete({ ...base, canal: 'otro' })?.canal).toBeUndefined()
    expect(sanearPaquete({ ...base, vence: 'ayer' })?.vence).toBeUndefined()
    expect(sanearPaquete(base)).not.toHaveProperty('canal')
  })
})

describe('componentes', () => {
  const futuro = new Date(Date.now() + 20 * 86400000).toISOString()
  const con = (extra: Partial<PaqueteDemo>, hijo: React.ReactNode) => render(<DemoProvider paquete={{ ...(sanearPaquete(base) as PaqueteDemo), ...extra }}>{hijo}</DemoProvider>)
  it('un demo anterior (sin canal ni fecha) no muestra nada', () => {
    const { container } = con({}, <><RecuadroValor /><PasoSiguienteDemo /></>)
    expect(container).toBeEmptyDOMElement()
  })
  it('sin canal pero con fecha: el botón y la fecha, sin recuadro de valor', () => {
    con({ vence: futuro }, <RecuadroValor />)
    expect(screen.getByRole('link', { name: 'Quiero esta tienda con mi menú' })).toHaveAttribute('href', expect.stringContaining('https://axrobles.com/empezar'))
    expect(screen.getByText(/Esta muestra está disponible hasta/)).toBeInTheDocument()
  })
  it('con canal: recuadro con título y botón; en la vista previa no hay fecha', () => {
    con({ canal: 'ninguno' }, <RecuadroValor />)
    expect(screen.getByRole('heading', { name: /Instagram/ })).toBeInTheDocument(); expect(screen.queryByText(/disponible hasta/)).toBeNull()
  })
  it('el paso siguiente tras el pedido solo sale en demos publicados (con fecha) y no en la vista previa', () => {
    const a = con({ vence: futuro }, <PasoSiguienteDemo />); expect(screen.getByText('¿Te gustó cómo se pide?')).toBeInTheDocument(); a.unmount()
    const b = con({ vence: futuro, previa: true }, <PasoSiguienteDemo />); expect(b.container).toBeEmptyDOMElement(); b.unmount()
    const c = con({}, <PasoSiguienteDemo />); expect(c.container).toBeEmptyDOMElement()
  })
})
