import { DEMO_RIDER } from '@/lib/demo'
import { getOrderRepository } from '@/lib/orders/repository'
import { nextStatus } from '@/lib/orders/status'
import type { Order } from '@/types/order'

/** Cuántos pasos de cocina hacen falta (confirmar, preparar, dejar listo) como máximo. */
const MAX_PASOS = 6

/** ¿El pedido va a domicilio? Solo esos le llegan a un repartidor. */
export const llevaRepartidor = (o: Pick<Order, 'deliveryMethod'>) => o.deliveryMethod === 'delivery'

/**
 * SOLO EN EL DEMO: hace por el visitante lo que en su negocio haría su cocina: lleva el pedido hasta "Listo" y se lo asigna al repartidor de ejemplo,
 * para que pueda ver cómo le llega. Devuelve false si no se pudo (el pedido no existe o no va a domicilio).
 */
export async function pasarAlRepartidorDeEjemplo(id: string): Promise<boolean> {
  const repo = getOrderRepository()
  const actual = repo.get(id)
  if (!actual || !llevaRepartidor(actual)) return false
  for (let i = 0; i < MAX_PASOS; i++) {
    const o = repo.get(id)
    if (!o || o.status === 'ready' || o.status === 'delivered' || o.status === 'cancelled') break
    const sig = nextStatus(o.status)
    if (!sig) break
    repo.updateStatus(id, sig)
  }
  return (await repo.assignRider?.(id, DEMO_RIDER.userId)) ?? false
}
