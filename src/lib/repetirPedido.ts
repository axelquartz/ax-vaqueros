import type { SavedOrder } from '@/lib/orderHistory'
import type { CartItem } from '@/types/cart'
import type { MenuData, Product, VariantGroup } from '@/types/menu'

const norm = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()

export interface RepetirResultado {
  /** Líneas listas para agregar al carrito, con el precio y las opciones de HOY (no las de aquel pedido). */
  lineas: Omit<CartItem, 'id'>[]
  /** Platillos que ya no se pueden pedir igual (no existen, no hay hoy o sus opciones cambiaron). */
  omitidos: string[]
}

/** Opciones del platillo según el menú de hoy. */
function grupos(p: Product, menu: MenuData): ({ id: string } & VariantGroup)[] {
  return p.variantGroups.map(id => ({ id, ...menu.variants[id] })).filter(g => g.options)
}

/**
 * Convierte un pedido guardado en líneas de carrito con el menú actual. Se busca el platillo por su id (pedidos nuevos) o por su nombre (los guardados antes),
 * las opciones por su id o por su etiqueta, y el precio siempre sale del menú de hoy. Si falta algo obligatorio, ese platillo se omite y se avisa.
 */
export function repetirPedido(pedido: SavedOrder, menu: MenuData): RepetirResultado {
  const lineas: RepetirResultado['lineas'] = []
  const omitidos: string[] = []
  for (const it of pedido.items ?? []) {
    const p = menu.products.find(x => (it.productId && x.id === it.productId)) ?? menu.products.find(x => norm(x.name) === norm(it.name))
    if (!p || !p.available) { omitidos.push(it.name); continue }
    const selectedVariants: Record<string, string> = {}, variantLabels: Record<string, string> = {}
    let extra = 0, completo = true
    for (const g of grupos(p, menu)) {
      const guardado = it.selectedVariants?.[g.id]
      const etiquetas = (it.variants?.[g.id] ?? '').split(',').map(norm).filter(Boolean)
      const ids = guardado
        ? guardado.split(',').filter(id => g.options.some(o => o.id === id))
        : g.options.filter(o => etiquetas.includes(norm(o.label))).map(o => o.id)
      if (!ids.length) { if (g.required) completo = false; continue }
      const usados = g.multi ? ids : ids.slice(0, 1)
      selectedVariants[g.id] = usados.join(',')
      variantLabels[g.id] = usados.map(id => g.options.find(o => o.id === id)!.label).join(', ')
      extra += usados.reduce((s, id) => s + (g.options.find(o => o.id === id)?.price ?? 0), 0)
    }
    if (!completo) { omitidos.push(`${it.name} (cambiaron sus opciones)`); continue }
    const quantity = Math.max(1, it.quantity | 0)
    lineas.push({ productId: p.id, name: p.name, quantity, unitPrice: p.price, selectedVariants, variantLabels, variantExtra: extra, subtotal: quantity * (p.price + extra) })
  }
  return { lineas, omitidos }
}
