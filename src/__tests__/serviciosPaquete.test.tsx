import { render, screen, fireEvent } from '@testing-library/react'
import { describe, expect, it, beforeAll } from 'vitest'
import { sanearCualquiera, sanearServicios } from '@/lib/demoPaquete'
import { datosDeServicios } from '@/lib/serviciosPaquete'
import { PaginaServicios } from '@/servicios-muestra/PaginaServicios'
import { GRAVITAS } from '@/servicios-muestra/gravitas'
import { acentoLegible } from '@/servicios-muestra/tema'
import { contraste } from '@/lib/brand'

const base = { v: 4, tipo: 'servicios', nombre: 'Contadores Ríos', color: '#2E6B4F', logo: '', giro: 'contable', ciudad: 'Zapopan', servicios: [{ nombre: 'Contabilidad mensual', texto: 'Registro de ingresos y gastos.' }, { nombre: 'Declaraciones', texto: '' }], ficha: { direccion: '', horario: '' }, fotos: {} }

beforeAll(() => {
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) { this.setAttribute('open', '') }
  HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) { this.removeAttribute('open') }
})

describe('paquete de servicios (v: 4)', () => {
  it('acepta un paquete válido y lo reconoce como "servicios"', () => {
    expect(sanearServicios(base)?.nombre).toBe('Contadores Ríos')
    expect(sanearCualquiera(base)?.tipo).toBe('servicios')
  })
  it('rechaza lo inválido: sin servicios, color malo, logo no válido o versión equivocada', () => {
    expect(sanearServicios({ ...base, servicios: [] })).toBeNull()
    expect(sanearServicios({ ...base, color: 'rojo' })).toBeNull()
    expect(sanearServicios({ ...base, logo: 'javascript:alert(1)' })).toBeNull()
    expect(sanearServicios({ ...base, v: 3 })).toBeNull()
  })
  it('descarta fotos que no son del almacén del demo y cualquier tipo de giro desconocido pasa a "otros"', () => {
    const p = sanearServicios({ ...base, giro: 'x', fotos: { portada: 'https://malo.com/a.jpg', fachada: 'https://abcdefghij.supabase.co/storage/v1/object/public/demo-fotos/p1/f.webp' } })!
    expect(p.giro).toBe('otros'); expect(p.fotos).toEqual({ fachada: 'https://abcdefghij.supabase.co/storage/v1/object/public/demo-fotos/p1/f.webp' })
  })
  it('el acento se aclara hasta leerse sobre fondo oscuro', () => { expect(contraste(acentoLegible('#1a1a1a'), '#0d0e0f')).toBeGreaterThanOrEqual(4.5) })
})

describe('datos de la página de un prospecto', () => {
  const d = datosDeServicios(sanearServicios(base)!)
  it('usa su nombre y servicios, y no inventa precios, cifras, testimonios ni personas', () => {
    expect(d.marca.principal).toBe('CONTADORES RÍOS'); expect(d.areas.areas.map(a => a.nombre)).toEqual(['Contabilidad mensual', 'Declaraciones'])
    expect(d.consulta.costos).toBeUndefined(); expect(d.despacho.datos).toBeUndefined(); expect(d.principios).toBeUndefined(); expect(d.hero.tarjeta).toBeUndefined()
    expect(JSON.stringify(d)).not.toMatch(/\$\d|testimonio|garantiz|aseguramos|años de experiencia/i)
  })
  it('sin fotos reales, todas son recuadros "Foto de muestra"', () => {
    expect(d.fotos.portada).toBeNull(); expect(d.fotos.biblioteca).toBeNull(); expect(d.fotos.fachada).toBeNull()
    const { container } = render(<PaginaServicios x={d} />)
    expect(container.querySelectorAll('figure.ph .slot').length).toBe(6); expect(container.querySelectorAll('figure.ph img').length).toBe(0)
    expect(screen.getAllByText("Foto de muestra").length).toBe(6)
  })
})

describe('Gravitas, el ejemplo', () => {
  it('lleva el aviso de muestra arriba y abajo y sus 6 fotos con la etiqueta', () => {
    const { container } = render(<PaginaServicios x={GRAVITAS} />)
    expect(container.querySelector('.demo')?.textContent).toMatch(/muestra/i); expect(container.querySelector('.legal')?.textContent).toMatch(/inventada/i)
    expect(container.querySelectorAll('figure.ph img').length).toBe(6); expect(screen.getAllByText('Foto de muestra').length).toBe(6)
  })
  it('el formulario y el WhatsApp son de mentira: avisan y no envían nada', () => {
    const { container } = render(<PaginaServicios x={GRAVITAS} />)
    fireEvent.click(screen.getAllByRole('button', { name: /WhatsApp/ })[0])
    expect(container.querySelector('dialog')?.textContent).toMatch(/página real/)
    const f = container.querySelector('form')!
    ;(f.elements.namedItem('nombre') as HTMLInputElement).value = 'Ana Pérez'; (f.elements.namedItem('telefono') as HTMLInputElement).value = '3300000000'
    fireEvent.submit(f); expect(container.querySelector('dialog')?.textContent).toMatch(/Gracias, Ana/); expect(container.querySelector('dialog')?.textContent).toMatch(/no se envió/)
  })
})
