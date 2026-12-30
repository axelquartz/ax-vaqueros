import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Foto } from '@/tienda-muestra/components/Foto'
import { Portada, type Diapositiva, type TextosPortada } from '@/tienda-muestra/components/Portada'

const textos: TextosPortada = { etiqueta: 'Joyería artesanal · Guadalajara', titulo: ['No necesitas gritar', 'para que te noten.'], texto: 'Oro, perlas y piedras.', cta: 'Descubrir la colección', cta2: 'Lo más deseado', lateral: 'Colección permanente', guia: 'Descubre' }
const diapositivas: Diapositiva[] = [
  { src: '/a.webp', alt: 'Foto A', posicion: '50% center', pieza: { id: 'collar-cuentas', nombre: 'Collar de Perlas Barrocas', precio: 680 } },
  { src: '/b.webp', movil: '/b-movil.webp', alt: 'Foto B', posicion: '50% center', coleccion: { id: 'aretes', nombre: 'Aretes' } },
  { src: '/c.webp', alt: 'Foto C', posicion: '50% center', coleccion: { id: 'pulseras', nombre: 'Pulseras' } },
]
const montar = () => render(<Portada textos={textos} diapositivas={diapositivas} base="/tienda-muestra" />)
const etiqueta = () => screen.getByText('En la campaña').closest('a')!.textContent ?? ''
const marcada = () => screen.getAllByRole('button', { name: /Ver la imagen/ }).findIndex(b => b.getAttribute('aria-current') === 'true')
const avanzar = (ms: number) => act(() => { vi.advanceTimersByTime(ms) })

const matchMedia = (reducir: boolean) => vi.stubGlobal('matchMedia', (q: string) => ({ matches: reducir && q.includes('reduce'), media: q, addEventListener: () => {}, removeEventListener: () => {}, addListener: () => {}, removeListener: () => {} }))
beforeEach(() => { vi.useFakeTimers(); matchMedia(false) })
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals() })

describe('portada de campaña', () => {
  it('lleva el titular en dos líneas, una región de carrusel y las tres diapositivas, solo la activa visible para lectores de pantalla', () => {
    montar()
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('No necesitas gritarpara que te noten.')
    expect(document.querySelector('section')).toHaveAttribute('aria-roledescription', 'carrusel')
    const grupos = document.querySelectorAll('[aria-roledescription=diapositiva]')
    expect(grupos).toHaveLength(3); expect([...grupos].map(g => g.getAttribute('aria-hidden'))).toEqual(['false', 'true', 'true'])
  })
  it('la etiqueta enlaza a la pieza si la foto la luce, y a una colección si las joyas no son del catálogo', () => {
    montar()
    expect(screen.getByRole('link', { name: /Collar de Perlas Barrocas/ })).toHaveAttribute('href', '/tienda-muestra/pieza/collar-cuentas'); expect(etiqueta()).toContain('$680')
    fireEvent.click(screen.getByRole('button', { name: 'Ver la imagen 2 de 3' }))
    const l = screen.getByRole('link', { name: /Aretes/ }); expect(l).toHaveAttribute('href', '/tienda-muestra/coleccion/aretes'); expect(etiqueta()).toContain('Ver la colección'); expect(etiqueta()).not.toContain('$')
  })
  it('los puntos eligen la imagen, marcan la actual y el contador la sigue', () => {
    montar()
    expect(marcada()).toBe(0); fireEvent.click(screen.getByRole('button', { name: 'Ver la imagen 3 de 3' }))
    expect(marcada()).toBe(2); expect(document.querySelector('p.font-display')?.textContent?.replace(/\s+/g, ' ')).toBe('03 / 03')
  })
  it('avanza sola cada 4.5 s y da la vuelta', () => {
    montar()
    avanzar(4400); expect(marcada()).toBe(0); avanzar(200); expect(marcada()).toBe(1)
    avanzar(4500); expect(marcada()).toBe(2); avanzar(4500); expect(marcada()).toBe(0)
  })
  it('el botón de pausa la detiene y reanudar la vuelve a poner en marcha', () => {
    montar()
    const pausa = screen.getByRole('button', { name: 'Pausar la campaña' }); expect(pausa).toHaveAttribute('aria-pressed', 'false')
    fireEvent.click(pausa); expect(screen.getByRole('button', { name: 'Reanudar la campaña' })).toHaveAttribute('aria-pressed', 'true')
    avanzar(30_000); expect(marcada()).toBe(0)
    fireEvent.click(screen.getByRole('button', { name: 'Reanudar la campaña' })); avanzar(4600); expect(marcada()).toBe(1)
  })
  it('se detiene mientras el cursor está encima o hay un elemento enfocado, y sigue al salir', () => {
    montar(); const seccion = document.querySelector('section')!
    fireEvent.mouseEnter(seccion); avanzar(20_000); expect(marcada()).toBe(0)
    fireEvent.mouseLeave(seccion); avanzar(4600); expect(marcada()).toBe(1)
    fireEvent.focus(screen.getByRole('link', { name: 'Descubrir la colección' })); avanzar(20_000); expect(marcada()).toBe(1)
  })
  it('con "reducir movimiento" no avanza sola, no ofrece pausa (no hace falta) y los puntos siguen funcionando', () => {
    matchMedia(true); montar()
    avanzar(30_000); expect(marcada()).toBe(0)
    expect(screen.queryByRole('button', { name: /Pausar|Reanudar/ })).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Ver la imagen 2 de 3' })); expect(marcada()).toBe(1)
  })
  it('los dos botones de la portada llevan a las colecciones y a lo más deseado', () => {
    montar()
    expect(screen.getByRole('link', { name: 'Descubrir la colección' })).toHaveAttribute('href', '#colecciones'); expect(screen.getByRole('link', { name: /Lo más deseado/ })).toHaveAttribute('href', '#lo-mas-deseado')
  })
})

describe('Foto con versión de celular', () => {
  it('usa <picture>: la vertical en pantallas angostas y la horizontal en las demás; sin versión, un <img> normal', () => {
    const a = render(<Foto src="/x.webp" srcMovil="/x-movil.webp" alt="X" />)
    expect(a.container.querySelector('picture source')).toHaveAttribute('media', '(max-width: 767px)'); expect(a.container.querySelector('picture source')?.getAttribute('srcset')).toContain('/x-movil.webp')
    expect(a.container.querySelector('picture img')?.getAttribute('src')).toContain('/x.webp'); a.unmount()
    const b = render(<Foto src="/y.webp" alt="Y" />); expect(b.container.querySelector('picture')).toBeNull(); expect(b.container.querySelector('img')).not.toBeNull()
  })
})
