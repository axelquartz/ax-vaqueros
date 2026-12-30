import data from '@/tienda-muestra/data/catalogo.json'
import type { Catalogo, ColeccionId, Pieza, Variante, VistaFoto } from '@/tienda-muestra/tipos'

export const catalogo = data as Catalogo
export const VISTAS: VistaFoto[] = ['producto', 'detalle', 'puesta']

export const piezaPorId = (id: string, cat: Catalogo = catalogo): Pieza | undefined => cat.piezas.find(p => p.id === id)
export const piezasDe = (c: ColeccionId, cat: Catalogo = catalogo): Pieza[] => cat.piezas.filter(p => p.coleccion === c)
export const variantePorId = (p: Pieza, id: string): Variante | undefined => p.variantes.find(v => v.id === id)
/** Dirección de la foto. Tienda de un prospecto: la suya, o '' si no tiene (recuadro de color). Ax Joyas: la del banco por id. */
export const rutaFoto = (p: Pick<Pieza, 'id' | 'urls'>, vista: VistaFoto) => (p.urls ? (p.urls[vista] ?? '') : `/images/tienda-muestra/${p.id}-${vista}.webp`)

/** Precio más bajo entre las variantes que sí hay (si todas están agotadas, el más bajo de todas). */
export function precioDesde(p: Pieza): number {
  const hay = p.variantes.filter(v => v.existencias > 0)
  return Math.min(...(hay.length ? hay : p.variantes).map(v => v.precio))
}
export const hayVariasTarifas = (p: Pieza) => new Set(p.variantes.map(v => v.precio)).size > 1
export const agotada = (p: Pieza) => p.variantes.every(v => v.existencias <= 0)

/** Leyenda de existencias de ejemplo: "Agotada", "Quedan 3" (5 o menos) o nada. */
export function leyendaExistencias(n: number): string | null {
  if (n <= 0) return 'Agotada'
  if (n === 1) return 'Queda 1'
  return n <= 5 ? `Quedan ${n}` : null
}
export const mx = (n: number) => `$${n.toLocaleString('es-MX')}`
