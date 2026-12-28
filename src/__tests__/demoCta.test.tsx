import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'

let ruta = '/'
vi.mock('next/navigation', () => ({ usePathname: () => ruta }))
let nombreDemo: string | null = null
vi.mock('@/lib/demoCliente', () => ({ useDemo: () => (nombreDemo ? { nombre: nombreDemo } : null) }))

describe('botón "empezar" del demo', () => {
  it('manda a axrobles.com/empezar en otra pestaña y sin referrer de opener', async () => {
    ruta = '/'
    const { DemoCta, URL_EMPEZAR } = await import('@/components/layout/DemoCta')
    render(<DemoCta />)
    const a = screen.getByRole('link', { name: /quiero esto en mi negocio/i })
    expect(URL_EMPEZAR).toBe('https://axrobles.com/empezar')
    expect(a).toHaveAttribute('href', 'https://axrobles.com/empezar'); expect(a).toHaveAttribute('target', '_blank'); expect(a.getAttribute('rel')).toContain('noopener')
  })
  it('con un demo abierto agrega de cuál viene (clave pública del negocio y su nombre)', async () => {
    ruta = '/'; nombreDemo = 'K Grill'
    const { DemoCta } = await import('@/components/layout/DemoCta')
    render(<DemoCta />)
    expect(screen.getByRole('link').getAttribute('href')).toBe('https://axrobles.com/empezar?demo=k-grill&negocio=K%20Grill'); nombreDemo = null
  })
  it('no aparece en el checkout ni en el estado del pedido; sí en el menú, Nosotros y Mis pedidos', async () => {
    const { DemoCta } = await import('@/components/layout/DemoCta')
    for (const r of ['/checkout', '/checkout/pago', '/order/A12', '/order']) { ruta = r; const { container, unmount } = render(<DemoCta />); expect(container.textContent, r).toBe(''); unmount() }
    for (const r of ['/', '/nosotros', '/pedidos']) { ruta = r; const { container, unmount } = render(<DemoCta />); expect(container.textContent, r).toContain('Quiero esto'); unmount() }
  })
})
