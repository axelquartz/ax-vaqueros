import { describe, expect, it } from 'vitest'
import { fotoSirveDePortada } from '@/components/menu/PortadaDemo'

describe('foto de portada del demo', () => {
  it('un banner (café, mesa) exige foto horizontal y grande; la de un platillo cuadrada o chica se omite', () => {
    for (const e of ['cafe', 'mesa'] as const) {
      expect(fotoSirveDePortada(1920, 1080, e)).toBe(true)
      expect(fotoSirveDePortada(1400, 900, e)).toBe(true)
      expect(fotoSirveDePortada(800, 800, e)).toBe(false)   // cuadrada
      expect(fotoSirveDePortada(1200, 600, e)).toBe(false)  // horizontal pero chica
      expect(fotoSirveDePortada(900, 500, e)).toBe(false)
      expect(fotoSirveDePortada(0, 0, e)).toBe(false)
    }
  })
  it('cremoso la usa en un círculo chico: basta con que no sea diminuta', () => {
    expect(fotoSirveDePortada(600, 600, 'cremoso')).toBe(true)
    expect(fotoSirveDePortada(200, 200, 'cremoso')).toBe(false)
  })
})
