import { describe, expect, it, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { cssDeEstilo, ESTILOS } from '@/lib/estilos'
import { marcaEjemplo, monogramaDe, slugDeNombre } from '@/lib/marcaEjemplo'
import { urlEmpezar, URL_EMPEZAR, URL_PLANES } from '@/lib/empezar'

let ruta = '/'
let demo: Record<string, unknown> | null = null
vi.mock('next/navigation', () => ({ usePathname: () => ruta }))
vi.mock('next/link', () => ({ default: ({ href, children, ...r }: { href: string; children: React.ReactNode }) => <a href={href} {...r}>{children}</a> }))
vi.mock('@/lib/demoCliente', () => ({ useDemo: () => demo }))
vi.mock('@/hooks/useCatalogo', () => ({ useCatalogo: () => ({
  categories: [{ id: 'todos', label: 'Todos', emoji: '' }, { id: 'a', label: 'Parrilla', emoji: '' }, { id: 'b', label: 'Bebidas', emoji: '' }],
  variants: {}, products: ['Premium', 'Clásico', 'Bibimbap', 'Margarita', 'Limonada'].map((n, i) => ({ id: `p${i}`, categoryId: 'a', name: n, description: '', price: 100 + i, available: true, featured: false, variantGroups: [], image: `/images/muestra/x${i}.webp` })),
}) }))

const png = 'data:image/png;base64,iVBORw0KGgo='
const base = { nombre: 'K Grill', color: '#E8DFD0', logo: png, estilo: 'oscuro', menu: undefined }

describe('ejemplo de marca', () => {
  it('es determinista, distinto al estilo y al color actuales, y con monograma', () => {
    const a = marcaEjemplo('K Grill', '#E8DFD0', 'oscuro'), b = marcaEjemplo('K Grill', '#E8DFD0', 'oscuro')
    expect(a).toEqual(b); expect(a.estilo).not.toBe('oscuro'); expect(a.color).not.toBe('#E8DFD0'); expect(a.monograma).toBe('KG')
    for (const e of ESTILOS) for (const n of ['Los Jates', 'Café Tostadero', 'Tacos El Faro']) expect(marcaEjemplo(n, '#26C4B5', e).estilo).not.toBe(e)
  })
  it('monograma y slug', () => {
    expect(monogramaDe('Los Jates')).toBe('LJ'); expect(monogramaDe('Pizzería')).toBe('PI'); expect(monogramaDe('')).toBe('·')
    expect(slugDeNombre('Café Tostadero & Co.')).toBe('cafe-tostadero-co'); expect(slugDeNombre('')).toBe('tu-negocio')
  })
  it('un color de marca saturado se aleja en matiz del actual', () => {
    expect(marcaEjemplo('Heladería Polar', '#C8553D', 'cremoso').color).not.toBe('#C8553D')
  })
})

describe('CSS de estilo con alcance', () => {
  it('limita las variables al contenedor y no toca html ni body', () => {
    const css = cssDeEstilo('#26C4B5', 'cremoso', '[data-tema="marca"]')
    expect(css.startsWith('[data-tema="marca"]{')).toBe(true); expect(css).toContain('--bg-base:'); expect(css).not.toContain('html{'); expect(css).not.toContain('body{')
    expect(cssDeEstilo('#26C4B5', 'cremoso')).toContain('html{color-scheme:light !important}')
  })
})

describe('liga de "empezar" con el demo', () => {
  it('lleva la clave pública del negocio y su nombre; sin nombre, la liga base', () => {
    expect(urlEmpezar('K Grill')).toBe('https://axrobles.com/empezar?demo=k-grill&negocio=K%20Grill'); expect(urlEmpezar('')).toBe(URL_EMPEZAR); expect(urlEmpezar(undefined)).toBe(URL_EMPEZAR)
    expect(URL_PLANES).toBe('https://axrobles.com/#planes'); expect(urlEmpezar('Café & Co')).toContain('negocio=Caf%C3%A9%20%26%20Co')
  })
})

describe('botón "Ver cómo se vería con tu marca"', () => {
  it('aparece en el demo de un prospecto y lleva al comparador', async () => {
    ruta = '/'; demo = { ...base }
    const { BotonVerPlanes } = await import('@/components/planes/BotonVerPlanes')
    render(<BotonVerPlanes />)
    expect(screen.getByRole('link', { name: /ver cómo se vería con tu marca/i })).toHaveAttribute('href', '/planes')
  })
  it('no aparece sin demo, en la vista previa ni en el pedido', async () => {
    const { BotonVerPlanes } = await import('@/components/planes/BotonVerPlanes')
    for (const [r, d] of [['/', null], ['/', { ...base, previa: true }], ['/checkout', { ...base }], ['/order/A1', { ...base }]] as const) {
      ruta = r; demo = d as typeof demo; const { container, unmount } = render(<BotonVerPlanes />); expect(container.textContent, `${r}`).toBe(''); unmount()
    }
  })
})

describe('comparador de planes', () => {
  it('muestra los dos lados con su menú, la etiqueta de ejemplo y ningún precio de planes', async () => {
    ruta = '/planes'; demo = { ...base }
    const { PlanesVs, ETIQUETA_EJEMPLO } = await import('@/components/planes/PlanesVs')
    const { container } = render(<PlanesVs />)
    expect(ETIQUETA_EJEMPLO).toBe('Ejemplo de marca: la tuya se diseña contigo')
    expect(screen.getByText(ETIQUETA_EJEMPLO)).toBeTruthy()
    expect(screen.getByRole('region', { name: 'Vende Directo' })).toBeTruthy(); expect(screen.getByRole('region', { name: 'Marca Propia' })).toBeTruthy()
    expect(screen.getAllByText('Limonada').length).toBe(2) // el mismo menú en las dos versiones
    expect(container.textContent).not.toMatch(/\$\s?(949|6,?000|599|0\b)/) // precios de planes: nunca aquí
    expect(screen.getByRole('link', { name: /ver precios y planes/i })).toHaveAttribute('href', 'https://axrobles.com/#planes')
    expect(screen.getByRole('link', { name: /empezar con mi negocio/i }).getAttribute('href')).toContain('demo=k-grill')
    expect(container.textContent).toContain('k-grill.axrobles.com'); expect(container.textContent).toContain('kgrill.com')
  })
  it('en celular alterna entre los dos lados', async () => {
    ruta = '/planes'; demo = { ...base }
    const { PlanesVs } = await import('@/components/planes/PlanesVs')
    render(<PlanesVs />)
    const marca = screen.getByRole('tab', { name: 'Marca Propia' }); fireEvent.click(marca)
    expect(marca).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('region', { name: 'Marca Propia' }).className).toContain('block')
  })
  it('sin demo abierto invita a abrirlo desde su liga', async () => {
    ruta = '/planes'; demo = null
    const { PlanesVs } = await import('@/components/planes/PlanesVs')
    const { container } = render(<PlanesVs />)
    expect(container.textContent).toMatch(/Abre esta página desde la liga/)
  })
})

describe('un solo aviso corto', () => {
  it('junta "demo de ejemplo" con lo que aplica a ese demo', async () => {
    const { mensajeDelAviso } = await import('@/components/layout/AnnouncementBanner')
    expect(mensajeDelAviso({}, 'x', 'Y')).toBe('Demo de ejemplo: todo es simulado, no se cobra nada.')
    expect(mensajeDelAviso({ simulado: { menu: true } }, 'x', 'Y')).toBe('Demo de ejemplo: todo es simulado, no se cobra nada. Menú de ejemplo: platillos y precios ilustrativos; el menú final será mucho más completo y real.')
    expect(mensajeDelAviso({ simulado: { menu: true, textos: true } }, 'x', 'Y')).toContain('Menú y textos de ejemplo.')
    expect(mensajeDelAviso({ simulado: { textos: true } }, 'x', 'Y')).toContain('Algunos textos son de ejemplo.')
    expect(mensajeDelAviso({ menuParcial: true }, 'x', 'Y')).toContain('el menú final será mucho más completo y real')
    expect(mensajeDelAviso({ menuParcial: true }, 'x', 'Y')).toContain('Carta corta de ejemplo')
    expect(mensajeDelAviso({ simulado: { menu: true } }, 'x', 'Y').length).toBeLessThan(180)
    expect(mensajeDelAviso(null, 'Demo de ejemplo de Brasa Burger: todo es simulado.', 'Brasa Burger')).toBe('Demo de ejemplo de Brasa Burger: todo es simulado.')
  })
})
