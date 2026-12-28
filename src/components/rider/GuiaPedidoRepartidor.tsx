'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useDemo } from '@/lib/demoCliente'
import { folioDeLaLiga } from '@/components/merchant/GuiaPedidoPanel'

/** Banda de la pantalla del repartidor en un demo nuevo que llega desde el Panel: explica qué se está viendo y cómo regresar. */
export function GuiaPedidoRepartidor() {
  const demo = useDemo()
  const [folio, setFolio] = useState<string | null>(null)
  useEffect(() => { setFolio(folioDeLaLiga(window.location.search)) }, [])
  if (!demo?.guiaPanel || !folio) return null
  return (
    <section aria-label="Así le llega a tu repartidor" className="rounded-xl border border-brand/50 bg-brand/10 px-4 py-3 space-y-1.5">
      <p className="text-foreground text-sm font-semibold">Así le llega a tu repartidor el pedido {folio}</p>
      <p className="text-secondary text-xs leading-snug">Ve la dirección, abre la ruta en su mapa y, al salir, comparte su ubicación para que tu cliente lo siga en vivo. Al entregar lo marca aquí.</p>
      <p className="text-xs"><Link href="/admin" className="underline text-brand-ink">← Volver al panel</Link> · <Link href={`/order/${folio}`} className="underline text-brand-ink">Ver cómo lo sigue tu cliente</Link></p>
    </section>
  )
}
