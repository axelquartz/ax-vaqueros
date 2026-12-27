import ordersData from '@/data/orders.json'
import type { Order } from '@/types/order'
import { generateHistory } from './history'
import { DEMO_RIDER, IS_DEMO } from '@/lib/demo'
import { catalogoActivo, hayCatalogoDemo } from '@/lib/catalogoActivo'
import { priceOrder } from '@/lib/pricing'
import type { MenuData } from '@/types/menu'

/**
 * Los pedidos de ejemplo guardan fechas relativas ("-12" = hace 12 minutos)
 * para que la demo siempre se vea fresca. Aquí se convierten a ISO.
 */
export function resolveTimestamp(value: string, now = Date.now()): string {
  const rel = /^-(\d+)$/.exec(value)
  return rel ? new Date(now - Number(rel[1]) * 60_000).toISOString() : value
}

/**
 * Pedidos de ejemplo con el menú de un demo (paquete v2): se conservan clientes, estados y tiempos de los pedidos de la piel,
 * pero los platillos, precios y totales salen del menú del negocio (un platillo principal y uno barato de acompañamiento).
 */
export function pedidosDeEjemploConMenu(menu: MenuData, plantillas: Order[]): Order[] {
  const disponibles = menu.products.filter(p => p.available && !p.variantGroups.some(g => menu.variants[g]?.required))
  const base = disponibles.length ? disponibles : menu.products.filter(p => p.available)
  if (!base.length) return []
  const principales = [...base].sort((a, b) => Number(b.featured) - Number(a.featured) || b.price - a.price)
  const baratos = [...base].sort((a, b) => a.price - b.price)
  return plantillas.map((o, i) => {
    const items = [
      { productId: principales[i % principales.length].id, quantity: 1 + (i % 2), selectedVariants: {} as Record<string, string> },
      { productId: baratos[i % Math.min(baratos.length, 4)].id, quantity: 1, selectedVariants: {} as Record<string, string> },
    ].filter((x, k, arr) => arr.findIndex(y => y.productId === x.productId) === k)
    const priced = priceOrder(items, o.deliveryMethod, menu.products, null, undefined, menu.variants)
    return {
      ...o,
      items: priced.lines.map(l => ({ productId: l.productId, name: l.name, quantity: l.quantity, unitPrice: l.unitPrice, variants: l.variantLabels, subtotal: l.subtotal })),
      subtotal: priced.subtotal, deliveryFee: priced.deliveryFee, total: priced.total,
    }
  })
}

/** Pedidos activos de ejemplo (orders.json, o armados con el menú del demo) */
export function seedActiveOrders(now = Date.now()): Order[] {
  const plantillas = ordersData.orders as Order[]
  const fuente = hayCatalogoDemo() ? pedidosDeEjemploConMenu(catalogoActivo(), plantillas) : plantillas
  return fuente.map(o => ({
    ...o,
    createdAt: resolveTimestamp(o.createdAt, now),
    updatedAt: resolveTimestamp(o.updatedAt, now),
    // Demo: los envíos de ejemplo ya vienen asignados al repartidor demo
    ...(IS_DEMO && o.deliveryMethod === 'delivery' ? { riderId: DEMO_RIDER.userId } : {}),
  }))
}

/** Siembra completa: pedidos activos + historial para el dashboard */
export function seedOrders(now = Date.now()): Order[] {
  return [...seedActiveOrders(now), ...generateHistory(now)]
}
