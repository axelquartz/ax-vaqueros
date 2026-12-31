'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { readOrders } from '@/lib/orderHistory'
import type { SavedOrder } from '@/lib/orderHistory'
import ordersData from '@/data/orders.json'
import { SiteHeader } from '@/components/layout/SiteHeader'
import { useCart } from '@/context/CartContext'
import { useCatalogo } from '@/hooks/useCatalogo'
import { FUNCIONES_NUEVAS } from '@/lib/funciones'
import { repetirPedido } from '@/lib/repetirPedido'

export default function PedidosPage() {
  const router = useRouter()
  const [orders, setOrders] = useState<SavedOrder[]>([])
  const [mounted, setMounted] = useState(false)
  const { addItem } = useCart()
  const menu = useCatalogo()
  const [aviso, setAviso] = useState<{ folio: string; texto: string } | null>(null)

  /** Repetir: agrega al carrito con el menú y los precios de hoy; si algo ya no se puede pedir igual, lo dice. */
  const repetir = (order: SavedOrder) => {
    const { lineas, omitidos } = repetirPedido(order, menu)
    if (!lineas.length) { setAviso({ folio: order.folio, texto: 'Este pedido ya no se puede repetir: sus platillos cambiaron o no están hoy.' }); return }
    lineas.forEach(l => addItem(l))
    if (omitidos.length) setAviso({ folio: order.folio, texto: `Agregamos lo que sí está hoy. No se pudo repetir: ${omitidos.join(', ')}.` })
    else router.push('/')
    if (omitidos.length) setTimeout(() => router.push('/'), 2200)
  }

  useEffect(() => {
    setOrders(readOrders())
    setMounted(true)
  }, [])

  const methodLabel = (id: string) =>
    ordersData.deliveryMethods.find(m => m.id === id)?.label ?? id

  const formatDate = (iso: string) => {
    const d = new Date(iso)
    return d.toLocaleDateString('es-MX', {
      day:   '2-digit',
      month: 'short',
      year:  'numeric',
      hour:  '2-digit',
      minute:'2-digit',
    })
  }

  return (
    <div className="min-h-screen">
      <SiteHeader />

      <main className="max-w-md mx-auto px-4 py-6 space-y-3">
        {!mounted && (
          <p className="text-muted text-sm text-center py-10">Cargando…</p>
        )}

        {mounted && orders.length === 0 && (
          <div className="text-center py-14 space-y-2">
            <p className="text-2xl">🧾</p>
            <p className="text-foreground text-sm font-medium">Sin pedidos guardados</p>
            <p className="text-muted text-xs">
              Tus folios se guardan en este dispositivo cuando realizas un pedido.
            </p>
            <button
              onClick={() => router.push('/')}
              className="mt-4 text-brand-ink text-sm hover:underline"
            >
              Ir al menú
            </button>
          </div>
        )}

        {mounted && orders.map(order => (
          <div key={order.folio} className="bg-surface border border-border hover:border-border-strong rounded-xl transition-colors">
            <button onClick={() => router.push(`/order/${order.folio}`)} className="w-full text-left px-4 py-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-display text-xl font-bold leading-none text-foreground tabular">{order.folio}</p>
                  <p className="text-muted text-xs mt-1.5">{formatDate(order.timestamp)}</p>
                  <p className="text-muted text-xs">{methodLabel(order.deliveryMethod)}</p>
                  <p className="text-muted text-xs">{order.itemCount} producto{order.itemCount !== 1 ? 's' : ''}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-display text-xl font-bold leading-none text-foreground tabular">${order.total}</p>
                </div>
              </div>
            </button>
            {FUNCIONES_NUEVAS && order.items?.length ? (
              <div className="px-4 pb-3">
                <button onClick={() => repetir(order)} className="rounded-full border border-brand px-4 py-2 text-[11px] font-bold uppercase tracking-[0.16em] text-brand-ink transition-colors hover:bg-brand hover:text-inverse">Repetir pedido</button>
                {aviso?.folio === order.folio && <p role="status" className="mt-2 text-xs text-secondary">{aviso.texto}</p>}
              </div>
            ) : null}
          </div>
        ))}

        {mounted && orders.length > 0 && (
          <p className="text-muted text-xs text-center pt-2">
            Se guardan en este dispositivo, hasta 30 pedidos.
          </p>
        )}
      </main>
    </div>
  )
}
