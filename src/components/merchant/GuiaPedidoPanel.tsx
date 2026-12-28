'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useDemo } from '@/lib/demoCliente'
import { llevaRepartidor, pasarAlRepartidorDeEjemplo } from '@/lib/guiaPedido'
import type { Order } from '@/types/order'

/** Folio que viene en la liga (?pedido=ORD-1234), o null. Solo letras, números y guiones. */
export function folioDeLaLiga(search: string): string | null {
  const v = new URLSearchParams(search).get('pedido')
  return v && /^[A-Za-z0-9-]{3,24}$/.test(v) ? v : null
}

/**
 * Banda del Panel en un demo nuevo que llega desde "Mira cómo te llega este pedido": señala el pedido recién hecho y, si va a domicilio, ofrece verlo en la pantalla del
 * repartidor. En el negocio real, la cocina deja el pedido listo y elige al repartidor; aquí el demo lo hace con un toque.
 */
export function GuiaPedidoPanel({ orders }: { orders: Order[] }) {
  const demo = useDemo()
  const router = useRouter()
  const [folio, setFolio] = useState<string | null>(null)
  const [ocupado, setOcupado] = useState(false)
  useEffect(() => { setFolio(folioDeLaLiga(window.location.search)) }, [])
  if (!demo?.guiaPanel || !folio) return null
  const pedido = orders.find(o => o.id === folio)
  if (!pedido) return <p role="note" className="rounded-xl border border-border bg-surface px-4 py-3 text-sm text-secondary">No encontramos el pedido {folio} en este navegador. <Link href="/" className="underline">Haz uno desde el menú</Link> y vuelve a abrirlo desde su pantalla de confirmación.</p>

  const verRepartidor = async () => {
    setOcupado(true)
    const ok = await pasarAlRepartidorDeEjemplo(folio)
    router.push(ok ? `/repartidor?pedido=${encodeURIComponent(folio)}` : '/repartidor')
  }
  return (
    <section aria-label="Tu pedido de prueba" className="rounded-xl border border-brand/50 bg-brand/10 px-4 py-3 space-y-2">
      <p className="text-foreground text-sm font-semibold">Este es el pedido que acabas de hacer: {pedido.id}</p>
      <p className="text-secondary text-xs leading-snug">Aquí lo ve tu cocina al instante, con aviso, y lo avanza con un toque. Pruébalo: confírmalo, prepáralo y márcalo listo.</p>
      {llevaRepartidor(pedido) ? (
        <>
          <button type="button" onClick={verRepartidor} disabled={ocupado} className="inline-flex items-center gap-1 rounded-full bg-brand px-4 py-2 text-sm font-bold text-inverse hover:opacity-90 disabled:opacity-60">
            Ver cómo lo recibe tu repartidor <span aria-hidden>→</span>
          </button>
          <p className="text-muted text-[11px] leading-snug">En tu negocio, tu cocina lo deja listo y eliges a tu repartidor. Aquí el demo lo hace por ti con un toque.</p>
        </>
      ) : (
        <p className="text-muted text-xs leading-snug">Este pedido es para recoger o mesa, así que no pasa por un repartidor. Haz otro y elige <strong className="text-foreground">Domicilio</strong> para ver esa pantalla. <Link href="/" className="underline">Ir al menú</Link></p>
      )}
    </section>
  )
}
