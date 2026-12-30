import { existsSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { GIROS_PLACEHOLDER, VARIANTES_PLACEHOLDER, fotoDeMuestra } from '@/lib/placeholders'

const DIR = path.join(process.cwd(), 'public', 'images', 'placeholders')

describe('fotos de muestra por giro', () => {
  it('cada giro con conteo tiene exactamente esos archivos <giro>-1..n.webp (el conteo no se desfasa de las imágenes)', () => {
    for (const g of GIROS_PLACEHOLDER) {
      const n = VARIANTES_PLACEHOLDER[g] ?? 0
      for (let i = 1; i <= n; i++) expect(existsSync(path.join(DIR, `${g}-${i}.webp`)), `${g}-${i}.webp`).toBe(true)
      expect(existsSync(path.join(DIR, `${g}-${n + 1}.webp`)), `${g}-${n + 1}.webp sobra: sube el conteo`).toBe(false)
    }
  })
  it('todos los giros ya tienen al menos una foto', () => {
    for (const g of GIROS_PLACEHOLDER) expect(VARIANTES_PLACEHOLDER[g] ?? 0, g).toBeGreaterThanOrEqual(1)
  })
  it('fotoDeMuestra: estable por nombre, dentro del rango y vacía para giros inválidos', () => {
    const a = fotoDeMuestra('ropa', 'Blusa lisa'); expect(a).toMatch(/^\/images\/placeholders\/ropa-[1-7]\.webp$/); expect(fotoDeMuestra('ropa', 'Blusa lisa')).toBe(a)
    expect(fotoDeMuestra('vidrio', 'Vaso')).toBe('/images/placeholders/vidrio-1.webp')
    expect(fotoDeMuestra('electronica', 'X')).toBeNull(); expect(fotoDeMuestra(undefined, 'X')).toBeNull()
    const vistas = new Set(Array.from({ length: 40 }, (_, i) => fotoDeMuestra('joyeria', `Producto ${i}`))); expect(vistas.size).toBeGreaterThan(1)
  })
  it('fotoDeMuestra: la foto sigue al tipo de producto por su nombre (la playera con la playera, los jeans con los jeans)', () => {
    expect(fotoDeMuestra('ropa', 'Playera básica de algodón')).toBe('/images/placeholders/ropa-3.webp')
    expect(fotoDeMuestra('ropa', 'Vestido camisero')).toBe('/images/placeholders/ropa-2.webp')
    expect(fotoDeMuestra('ropa', 'Jeans de corte alto')).toBe('/images/placeholders/ropa-5.webp')
    expect(fotoDeMuestra('ropa', 'Pantalón recto')).toBe('/images/placeholders/ropa-5.webp')
    expect(fotoDeMuestra('ropa', 'Camisa clásica')).toBe('/images/placeholders/ropa-4.webp')
    expect(fotoDeMuestra('joyeria', 'Aretes de gota')).toBe('/images/placeholders/joyeria-2.webp')
    expect(fotoDeMuestra('joyeria', 'Anillo de plata')).toBe('/images/placeholders/joyeria-4.webp')
    expect(fotoDeMuestra('velas', 'Vela de lavanda')).toBe('/images/placeholders/velas-1.webp')
    expect(fotoDeMuestra('bolsas', 'Bolsa cruzada mini')).toBe('/images/placeholders/bolsas-2.webp')
    expect(fotoDeMuestra('artesanias', 'Cualquier pieza')).toBe('/images/placeholders/artesanias-1.webp')
    expect(fotoDeMuestra('ropa', 'Producto sin pista')).toMatch(/^\/images\/placeholders\/ropa-[1-7]\.webp$/)
  })
})
