import { describe, expect, it } from 'vitest'
import { contraste } from '@/lib/brand'
import { DEFINICION, ESTILOS, cssDeEstilo, estiloValido, paletaEstilo } from '@/lib/estilos'

const COLORES = ['#F29CB7', '#FFD54F', '#8DB580', '#CC2608', '#FF8A0A', '#E8DFD0', '#1E3A5F', '#FFFFFF', '#000000']

describe.each(ESTILOS)('estilo %s', est => {
  const e = DEFINICION[est]
  it('texto legible (AA) sobre todos los fondos', () => {
    for (const fondo of [e.base, e.surface, e.elevated, e.overlay]) {
      expect(contraste(e.text, fondo)).toBeGreaterThanOrEqual(7)
      expect(contraste(e.secondary, fondo)).toBeGreaterThanOrEqual(4.5)
      expect(contraste(e.muted, fondo)).toBeGreaterThanOrEqual(4.5)
    }
  })
  it.each(COLORES)('color de marca %s se lee y su texto encima también', color => {
    const p = paletaEstilo(color, est)
    for (const fondo of [p.base, p.surface, p.elevated, p.overlay]) expect(contraste(p.tinta, fondo)).toBeGreaterThanOrEqual(4.5)
    expect(contraste(p.inverso, p.brand)).toBeGreaterThanOrEqual(4.5)
    expect(cssDeEstilo(color, est)).toContain(`--brand:${p.brand}`)
  })
  it('el texto sigue legible sobre fondos teñidos con colores de marca intensos', () => {
    for (const color of COLORES) {
      const p = paletaEstilo(color, est)
      for (const fondo of [p.base, p.surface, p.elevated, p.overlay]) {
        expect(contraste(e.text, fondo)).toBeGreaterThanOrEqual(7)
        expect(contraste(e.muted, fondo)).toBeGreaterThanOrEqual(4.5)
      }
    }
  })
  it('un rosa pastel conserva su tono en el relleno (no se vuelve malva)', () => {
    if (est === 'cremoso') expect(paletaEstilo('#F29CB7', est).brand).toBe('#F29CB7')
  })
})

describe('estiloValido', () => {
  it('solo acepta los 4 estilos', () => {
    expect(estiloValido('mesa')).toBe('mesa')
    expect(estiloValido('oscuro')).toBe('oscuro')
    expect(estiloValido('neon')).toBeNull()
    expect(estiloValido(undefined)).toBeNull()
  })
})
