/**
 * Destacados y combinaciones de un demo, calculados SOLO con los platillos y precios reales de la carta del negocio.
 * Nada de platillos de ejemplo, ni descuentos inventados: la "combinación" es un platillo + una bebida o un postre
 * de su carta, con la suma exacta de sus precios. Si la carta no alcanza, la sección no aparece.
 */
import type { MenuData, Product } from '@/types/menu'

const BEBIDA = /bebida|caf[eé]|agua|refresco|malteada|licuado|jugo|cerveza|t[eé]\b|limonada|smoothie|frapp|coctel|licor|destilad|vino|soju|michelada|whisk|tequila|mezcal/i
const POSTRE = /postre|helado|pastel|dulce|paleta|galleta|\bpay\b|nieve|pan dulce|flan|brownie/i
const APARTE = /extra|salsa|complemento|guarnici|todos/i

export interface Combo { principal: Product; extra: Product; tipo: 'bebida' | 'postre'; total: number }

const tipoDe = (label: string): 'bebida' | 'postre' | 'aparte' | 'principal' =>
  APARTE.test(label) ? 'aparte' : BEBIDA.test(label) ? 'bebida' : POSTRE.test(label) ? 'postre' : 'principal'

const disponibles = (menu: MenuData) => menu.products.filter(p => p.available)

/** Los que el negocio marcó como populares; si no marcó suficientes, uno por categoría (el de mayor precio con foto). Máximo 4; menos de 2 = nada. */
export function destacados(menu: MenuData, max = 4): Product[] {
  const lista = disponibles(menu)
  if (lista.length < 6) return []
  const marcados = lista.filter(p => p.featured).slice(0, max)
  if (marcados.length >= 2) return marcados
  // Sin marcados: uno por categoría (el de mayor precio con foto), empezando por la comida; las bebidas y los postres solo completan si hacen falta.
  const etiqueta = new Map(menu.categories.map(c => [c.id, tipoDe(c.label)]))
  const porCategoria = (cuales: (t: string | undefined) => boolean) => {
    const m = new Map<string, Product>()
    for (const p of lista.filter(x => x.image && cuales(etiqueta.get(x.categoryId))).sort((a, b) => b.price - a.price)) if (!m.has(p.categoryId)) m.set(p.categoryId, p)
    return [...m.values()]
  }
  const comida = porCategoria(t => t === 'principal')
  const elegidos = [...comida, ...porCategoria(t => t !== 'principal' && t !== 'aparte')].slice(0, max)
  return elegidos.length >= 2 ? elegidos : []
}

/** Hasta 3 combinaciones: platillos de la carta con una bebida y/o un postre de la misma carta. Menos de 2 posibles = ninguna. */
export function combos(menu: MenuData, max = 3): Combo[] {
  const etiqueta = new Map(menu.categories.map(c => [c.id, tipoDe(c.label)]))
  const lista = disponibles(menu)
  const por = (t: string) => lista.filter(p => etiqueta.get(p.categoryId) === t)
  const principales = por('principal').sort((a, b) => Number(b.featured) - Number(a.featured))
  const bebidas = por('bebida').sort((a, b) => a.price - b.price)
  const postres = por('postre').sort((a, b) => a.price - b.price)
  const extras: { p: Product; tipo: 'bebida' | 'postre' }[] = []
  for (let i = 0; i < Math.max(bebidas.length, postres.length); i++) {
    if (bebidas[i]) extras.push({ p: bebidas[i], tipo: 'bebida' })
    if (postres[i]) extras.push({ p: postres[i], tipo: 'postre' })
  }
  if (!principales.length || !extras.length) return []
  const salida: Combo[] = []
  for (let i = 0; i < principales.length && salida.length < max; i++) {
    const x = extras[i % extras.length]
    salida.push({ principal: principales[i], extra: x.p, tipo: x.tipo, total: principales[i].price + x.p.price })
  }
  return salida.length >= 2 ? salida : []
}

/** Hasta `max` platillos para una muestra visual del menú (el comparador de planes): los marcados como populares y, después, la comida con foto de mayor precio;
 *  las bebidas y los postres solo completan. Siempre platillos reales de su carta. */
export function muestraDeMenu(menu: MenuData, max = 4): Product[] {
  const etiqueta = new Map(menu.categories.map(c => [c.id, tipoDe(c.label)]))
  const lista = disponibles(menu)
  const orden = (a: Product, b: Product) => Number(b.featured) - Number(a.featured) || Number(!!b.image) - Number(!!a.image) || b.price - a.price
  const comida = lista.filter(p => etiqueta.get(p.categoryId) === 'principal').sort(orden)
  const resto = lista.filter(p => etiqueta.get(p.categoryId) !== 'principal' && etiqueta.get(p.categoryId) !== 'aparte').sort(orden)
  return [...comida, ...resto, ...lista.filter(p => etiqueta.get(p.categoryId) === 'aparte')].slice(0, max)
}
