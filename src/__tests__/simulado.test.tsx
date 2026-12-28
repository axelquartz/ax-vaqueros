import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { sanearPaquete } from '@/lib/demoPaquete'

const png = 'data:image/png;base64,iVBORw0KGgo='
const base = { v: 1, nombre: 'K Grill', giro: 'brasa', color: '#E8DFD0', logo: png, historia: '', ficha: {}, fotos: [] }

describe('contenido simulado del demo', () => {
  it('el paquete acepta solo los avisos conocidos y solo con true exacto', () => {
    expect(sanearPaquete({ ...base, simulado: { menu: true, textos: true } })?.simulado).toEqual({ menu: true, textos: true })
    expect(sanearPaquete({ ...base, simulado: { menu: true } })?.simulado).toEqual({ menu: true })
    expect(sanearPaquete({ ...base, simulado: { menu: 'sí', otro: true } })?.simulado).toBeUndefined()
    expect(sanearPaquete({ ...base })?.simulado).toBeUndefined()
  })
  it('el aviso de menú de ejemplo y la etiqueta solo salen cuando el demo es simulado', async () => {
    vi.resetModules()
    const demoPkg = (simulado?: object) => ({ ...base, nombre: 'K Grill', simulado })
    vi.doMock('@/lib/demoCliente', () => ({ useDemo: () => demoPkg({ menu: true }) }))
    const a = await import('@/components/menu/AvisoDeEjemplo')
    render(<><a.AvisoDeEjemplo /><a.EtiquetaEjemplo /></>)
    expect(screen.getByRole('note').textContent).toMatch(/Menú de ejemplo.*no son los reales de K Grill/)
    expect(screen.getByText('Ejemplo')).toBeTruthy()
    vi.resetModules(); vi.doMock('@/lib/demoCliente', () => ({ useDemo: () => demoPkg() }))
    const b = await import('@/components/menu/AvisoDeEjemplo')
    const { container } = render(<><b.AvisoDeEjemplo /><b.EtiquetaEjemplo /></>)
    expect(container.textContent).toBe('')
  })
})
