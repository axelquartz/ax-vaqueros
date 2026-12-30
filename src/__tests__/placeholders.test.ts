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
})
