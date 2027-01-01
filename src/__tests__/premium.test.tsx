import { act, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ScrollEstado } from '@/components/layout/ScrollEstado'
import { useImagenOpcional } from '@/lib/useImagenOpcional'
import { recorridoActual, RECORRIDOS } from '@/components/layout/RecorridosDemo'

afterEach(() => { vi.unstubAllGlobals(); delete document.documentElement.dataset.scrolled })

describe('encabezado que reacciona al desplazarse', () => {
  it('marca <html data-scrolled> según el desplazamiento y lo limpia al desmontar', async () => {
    vi.stubGlobal('requestAnimationFrame', (f: FrameRequestCallback) => { f(0); return 0 })
    const { unmount } = render(<ScrollEstado />)
    expect(document.documentElement.dataset.scrolled).toBe('0')
    Object.defineProperty(window, 'scrollY', { value: 200, configurable: true })
    act(() => { window.dispatchEvent(new Event('scroll')) })
    expect(document.documentElement.dataset.scrolled).toBe('1')
    Object.defineProperty(window, 'scrollY', { value: 0, configurable: true })
    act(() => { window.dispatchEvent(new Event('scroll')) })
    expect(document.documentElement.dataset.scrolled).toBe('0')
    unmount(); expect(document.documentElement.dataset.scrolled).toBeUndefined()
  })
})

describe('imagen opcional con respaldos', () => {
  function Prueba({ urls }: { urls: string[] }) { const u = useImagenOpcional(urls); return <p data-testid="r">{u ?? 'ninguna'}</p> }
  /** Simula Image: las direcciones que contienen "ok" cargan (800 px), las demás fallan. */
  const imagenes = () => vi.stubGlobal('Image', class { naturalWidth = 0; onload: (() => void) | null = null; onerror: (() => void) | null = null; set src(v: string) { queueMicrotask(() => { if (v.includes('ok')) { this.naturalWidth = 800; this.onload?.() } else this.onerror?.() }) } })
  it('usa la primera que carga y cae a la siguiente si la primera no existe', async () => {
    imagenes(); render(<Prueba urls={['/no-existe.webp', '/general-ok.webp']} />)
    await waitFor(() => expect(screen.getByTestId('r')).toHaveTextContent('/general-ok.webp'))
  })
  it('si ninguna existe, no hay imagen y nada se rompe', async () => {
    imagenes(); render(<Prueba urls={['/a.webp', '/b.webp']} />)
    await act(async () => { await Promise.resolve(); await Promise.resolve() })
    expect(screen.getByTestId('r')).toHaveTextContent('ninguna')
  })
})

describe('recorridos del demo', () => {
  it('el panel y el repartidor se reconocen; todo lo demás es el recorrido del cliente', () => {
    expect(recorridoActual('/')).toBe('cliente'); expect(recorridoActual('/checkout')).toBe('cliente'); expect(recorridoActual('/order/ORD-1')).toBe('cliente')
    expect(recorridoActual('/admin')).toBe('panel'); expect(recorridoActual('/admin/pedidos')).toBe('panel')
    expect(recorridoActual('/repartidor')).toBe('repartidor'); expect(recorridoActual('/administracion')).toBe('cliente')
    expect(RECORRIDOS.map(r => r.id)).toEqual(['cliente', 'panel', 'repartidor'])
  })
})

describe('bienvenida de los demos publicados', () => {
  it('muestra el nombre (y el logo solo si viene), oculta a los lectores de pantalla y usa los colores que se le dan', async () => {
    const { Bienvenida } = await import('@/components/layout/Bienvenida')
    const { container, rerender } = render(<Bienvenida nombre="Cortes Selectos" />)
    const raiz = container.firstElementChild as HTMLElement
    expect(raiz).toHaveAttribute('aria-hidden', 'true'); expect(raiz).toHaveTextContent('Cortes Selectos'); expect(container.querySelector('img')).toBeNull()
    rerender(<Bienvenida nombre="Gravitas" logo="data:image/png;base64,AAAA" colores={{ fondo: 'rgb(13, 13, 15)', tinta: 'rgb(241, 238, 232)', acento: 'rgb(200, 160, 90)' }} />)
    expect(container.querySelector('img')).toHaveAttribute('src', 'data:image/png;base64,AAAA')
    expect((container.firstElementChild as HTMLElement).style.background).toContain('rgb(13, 13, 15)')
  })
})

describe('vencimiento de los demos publicados antes de que el paquete lo llevara', () => {
  it('toma la fecha de la base si el paquete no trae la suya; si ya la trae, no la cambia', async () => {
    const { conVencimiento } = await import('@/lib/demoPaquete')
    const menu = (vence?: string) => ({ tipo: 'menu', paquete: { v: 2, nombre: 'X', ...(vence ? { vence } : {}) } }) as never
    expect((conVencimiento(menu(), '2027-01-14T18:00:00.000Z') as { paquete: { vence?: string } }).paquete.vence).toBe('2027-01-14T18:00:00.000Z')
    expect((conVencimiento(menu('2027-02-01T00:00:00.000Z'), '2027-01-14T18:00:00.000Z') as { paquete: { vence?: string } }).paquete.vence).toBe('2027-02-01T00:00:00.000Z')
    expect(conVencimiento(null, '2027-01-14T18:00:00.000Z')).toBeNull()
    expect((conVencimiento(menu(), 'no es fecha') as { paquete: { vence?: string } }).paquete.vence).toBeUndefined()
    expect((conVencimiento(menu(), undefined) as { paquete: { vence?: string } }).paquete.vence).toBeUndefined()
  })
})
