import { catalogo, piezaPorId, variantePorId } from '@/tienda-muestra/lib/catalogo'
import { aplicarCupon, type ResultadoCupon } from '@/tienda-muestra/lib/cupon'
import { cotizarEnvio, type Cotizacion } from '@/tienda-muestra/lib/envio'
import type { Catalogo, Linea } from '@/tienda-muestra/tipos'

/** Empaque de regalo opcional: costo por pieza (de ejemplo). */
export const EMPAQUE_REGALO = 45
export const MAX_POR_LINEA = 10

const igual = (a: Linea, piezaId: string, varianteId: string) => a.piezaId === piezaId && a.varianteId === varianteId

/** Existencias de ejemplo de una línea (0 si la pieza o variante ya no existe). */
export const existenciasDe = (piezaId: string, varianteId: string, cat: Catalogo = catalogo): number => {
  const p = piezaPorId(piezaId, cat)
  return (p && variantePorId(p, varianteId)?.existencias) || 0
}
const tope = (piezaId: string, varianteId: string, cat: Catalogo) => Math.min(MAX_POR_LINEA, existenciasDe(piezaId, varianteId, cat))

/** Agrega piezas; nunca pasa de las existencias y no deja agregar una variante agotada. */
export function agregar(lineas: Linea[], piezaId: string, varianteId: string, cantidad = 1, cat: Catalogo = catalogo): Linea[] {
  const max = tope(piezaId, varianteId, cat)
  if (max <= 0 || cantidad < 1) return lineas
  const actual = lineas.find(l => igual(l, piezaId, varianteId))
  if (!actual) return [...lineas, { piezaId, varianteId, cantidad: Math.min(cantidad, max), regalo: false }]
  return lineas.map(l => (l === actual ? { ...l, cantidad: Math.min(l.cantidad + cantidad, max) } : l))
}
export function cambiarCantidad(lineas: Linea[], piezaId: string, varianteId: string, cantidad: number, cat: Catalogo = catalogo): Linea[] {
  if (cantidad < 1) return lineas.filter(l => !igual(l, piezaId, varianteId))
  const max = tope(piezaId, varianteId, cat)
  return lineas.map(l => (igual(l, piezaId, varianteId) ? { ...l, cantidad: Math.min(cantidad, Math.max(max, 1)) } : l))
}
export const quitar = (lineas: Linea[], piezaId: string, varianteId: string) => lineas.filter(l => !igual(l, piezaId, varianteId))
export const alternarRegalo = (lineas: Linea[], piezaId: string, varianteId: string) => lineas.map(l => (igual(l, piezaId, varianteId) ? { ...l, regalo: !l.regalo } : l))

export interface LineaPrecio { linea: Linea; nombre: string; variante: string; precioUnitario: number; subtotal: number; empaque: number; pesoG: number }

export function precioLinea(l: Linea, cat: Catalogo = catalogo): LineaPrecio | null {
  const p = piezaPorId(l.piezaId, cat), v = p && variantePorId(p, l.varianteId)
  if (!p || !v) return null
  return { linea: l, nombre: p.nombre, variante: v.etiqueta, precioUnitario: v.precio, subtotal: v.precio * l.cantidad, empaque: l.regalo ? EMPAQUE_REGALO * l.cantidad : 0, pesoG: p.pesoG * l.cantidad }
}

export interface ResumenCarrito {
  lineas: LineaPrecio[]
  piezas: number
  subtotal: number
  empaque: number
  cupon: ResultadoCupon
  descuento: number
  pesoPiezasG: number
  envio: Cotizacion | null
  /** Con todo incluido: piezas + empaque − cupón + envío (si ya se cotizó). */
  total: number
}

export function resumir(lineas: Linea[], codigoCupon = '', cp = '', cat: Catalogo = catalogo): ResumenCarrito {
  const lp = lineas.map(l => precioLinea(l, cat)).filter((x): x is LineaPrecio => x !== null)
  const subtotal = lp.reduce((s, l) => s + l.subtotal, 0)
  const empaque = lp.reduce((s, l) => s + l.empaque, 0)
  const pesoPiezasG = lp.reduce((s, l) => s + l.pesoG, 0)
  const cupon = aplicarCupon(codigoCupon, subtotal)
  const envio = cp.trim() ? cotizarEnvio(cp, pesoPiezasG) : null
  const costoEnvio = envio?.ok ? envio.costo : 0
  return { lineas: lp, piezas: lp.reduce((s, l) => s + l.linea.cantidad, 0), subtotal, empaque, cupon, descuento: cupon.descuento, pesoPiezasG, envio, total: subtotal + empaque - cupon.descuento + costoEnvio }
}

/** Número de pedido de EJEMPLO: estable para el mismo carrito, claramente de muestra. */
export function numeroDePedido(lineas: Linea[], prefijo = 'AXJ-MUESTRA'): string {
  const s = lineas.map(l => `${l.piezaId}:${l.varianteId}:${l.cantidad}:${l.regalo ? 1 : 0}`).join('|')
  let h = 7
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 100000
  return `${prefijo}-${String(h).padStart(5, '0')}`
}
