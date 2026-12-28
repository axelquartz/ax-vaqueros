/**
 * "Ejemplo de marca" para el comparador de planes (Vende Directo contra Marca Propia): una dirección de identidad GENERADA a partir del nombre del negocio, solo para
 * que se vea la diferencia. No es el diseño real (ese se hace con el cliente) y la pantalla lo dice. Determinista: el mismo negocio siempre ve el mismo ejemplo.
 */
import { ESTILOS, type EstiloId } from '@/lib/estilos'
import { hexValido } from '@/lib/brand'

export interface MarcaEjemplo { estilo: EstiloId; color: string; monograma: string }

/** Acentos pensados para marcas de comida (se lee bien con texto claro u oscuro encima). */
const ACENTOS = ['#C8553D', '#2F7D6B', '#D9A441', '#3B5BA5', '#B4457A', '#7A5C3E', '#E0693A', '#4F8A3C']

const hash = (t: string): number => { let h = 5381; for (const c of t.toLowerCase()) h = ((h << 5) + h + c.charCodeAt(0)) >>> 0; return h }

function matiz(hex: string): { h: number; s: number } {
  const n = parseInt(hex.slice(1), 16), r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn
  if (d === 0) return { h: 0, s: 0 }
  const h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4
  return { h: ((h * 60) + 360) % 360, s: d / (1 - Math.abs(mx + mn - 1) || 1) }
}
const distanciaMatiz = (a: number, b: number) => { const d = Math.abs(a - b) % 360; return Math.min(d, 360 - d) }

export function monogramaDe(nombre: string): string {
  const palabras = nombre.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9 ]/g, ' ').split(/\s+/).filter(Boolean)
  if (!palabras.length) return '·'
  return (palabras.length === 1 ? palabras[0].slice(0, 2) : palabras[0][0] + palabras[1][0]).toUpperCase()
}

/** Un estilo distinto al actual y un color de marca distinto al actual (si el actual es neutro, cualquiera de los acentos). */
export function marcaEjemplo(nombre: string, colorActual: string, estiloActual?: EstiloId): MarcaEjemplo {
  const h = hash(nombre)
  const otros = ESTILOS.filter(e => e !== estiloActual)
  const estilo = otros[h % otros.length]
  const actual = matiz(hexValido(colorActual) ?? '#888888')
  const lejanos = ACENTOS.filter(c => actual.s < 0.2 || distanciaMatiz(matiz(c).h, actual.h) > 40)
  const color = (lejanos.length ? lejanos : ACENTOS)[(h >>> 3) % (lejanos.length || ACENTOS.length)]
  return { estilo, color, monograma: monogramaDe(nombre) }
}

/** "K Grill" → "k-grill" (para direcciones de ejemplo y para saber de qué demo viene alguien). */
export function slugDeNombre(nombre: string): string {
  return nombre.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'tu-negocio'
}
