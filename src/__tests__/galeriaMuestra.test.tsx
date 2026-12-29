import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { Galeria } from '@/tienda-muestra/components/Galeria'
import { VISTAS, piezaPorId } from '@/tienda-muestra/lib/catalogo'

const pieza = piezaPorId('aretes-gota')!
const indicador = () => screen.getByText((_, el) => el?.tagName === 'P' && /^\s*Foto\s*\d \/ 3\s*$/.test(el.textContent ?? '')).textContent!.replace(/\s+/g, ' ').trim()
const grupo = () => screen.getByRole('group', { name: /Fotos de Aretes Gota/ })
const puntero = (el: Element, tipo: 'pointerdown' | 'pointerup', x: number, y = 100) => fireEvent(el, new MouseEvent(tipo, { clientX: x, clientY: y, bubbles: true }))

describe('galería de la ficha de una pieza', () => {
  it('muestra las 3 fotos, el indicador 1 / 3, las dos flechas y las 3 miniaturas', () => {
    render(<Galeria pieza={pieza} />)
    expect(indicador()).toBe('Foto 1 / 3')
    expect(screen.getByRole('button', { name: 'Foto anterior' })).toBeInTheDocument(); expect(screen.getByRole('button', { name: 'Foto siguiente' })).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: /foto \d de 3/ })).toHaveLength(VISTAS.length)
    expect(screen.getAllByText('Foto de muestra').length).toBeGreaterThanOrEqual(3) // cada imagen lleva su etiqueta
  })
  it('las flechas avanzan y retroceden, y dan la vuelta en los extremos', () => {
    render(<Galeria pieza={pieza} />)
    fireEvent.click(screen.getByRole('button', { name: 'Foto siguiente' })); expect(indicador()).toBe('Foto 2 / 3')
    fireEvent.click(screen.getByRole('button', { name: 'Foto siguiente' })); fireEvent.click(screen.getByRole('button', { name: 'Foto siguiente' })); expect(indicador()).toBe('Foto 1 / 3')
    fireEvent.click(screen.getByRole('button', { name: 'Foto anterior' })); expect(indicador()).toBe('Foto 3 / 3')
  })
  it('las miniaturas eligen la foto y marcan la actual', () => {
    render(<Galeria pieza={pieza} />)
    const minis = screen.getAllByRole('button', { name: /foto \d de 3/ })
    fireEvent.click(minis[2]); expect(indicador()).toBe('Foto 3 / 3'); expect(minis[2]).toHaveAttribute('aria-current', 'true'); expect(minis[0]).not.toHaveAttribute('aria-current')
  })
  it('el teclado cambia de foto: ← → Inicio y Fin', () => {
    render(<Galeria pieza={pieza} />)
    const g = grupo(); expect(g).toHaveAttribute('tabindex', '0')
    fireEvent.keyDown(g, { key: 'ArrowRight' }); expect(indicador()).toBe('Foto 2 / 3')
    fireEvent.keyDown(g, { key: 'End' }); expect(indicador()).toBe('Foto 3 / 3')
    fireEvent.keyDown(g, { key: 'ArrowLeft' }); expect(indicador()).toBe('Foto 2 / 3')
    fireEvent.keyDown(g, { key: 'Home' }); expect(indicador()).toBe('Foto 1 / 3')
    fireEvent.keyDown(g, { key: 'a' }); expect(indicador()).toBe('Foto 1 / 3')
  })
  it('deslizar a la izquierda avanza y a la derecha retrocede; un toque o un gesto vertical no hacen nada', () => {
    render(<Galeria pieza={pieza} />)
    const g = grupo()
    puntero(g, 'pointerdown', 300); puntero(g, 'pointerup', 200); expect(indicador()).toBe('Foto 2 / 3')
    puntero(g, 'pointerdown', 200); puntero(g, 'pointerup', 300); expect(indicador()).toBe('Foto 1 / 3')
    puntero(g, 'pointerdown', 200); puntero(g, 'pointerup', 190); expect(indicador()).toBe('Foto 1 / 3')            // movimiento chico
    puntero(g, 'pointerdown', 300, 100); puntero(g, 'pointerup', 230, 300); expect(indicador()).toBe('Foto 1 / 3') // más vertical que horizontal
  })
  it('las fotos que no se ven se ocultan a los lectores de pantalla', () => {
    render(<Galeria pieza={pieza} />)
    fireEvent.click(screen.getByRole('button', { name: 'Foto siguiente' }))
    const ocultas = grupo().querySelectorAll('[aria-hidden="true"]')
    expect(ocultas.length).toBe(2)
  })
})
