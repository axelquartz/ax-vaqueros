'use client'

import Link from 'next/link'
import { useDemo } from '@/lib/demoCliente'

/**
 * Solo en los demos nuevos (paquete con guiaPanel): al terminar el pedido de prueba, un botón lleva al Panel de cocina con ESE pedido ya a la vista,
 * para que el dueño vea cómo le llega sin buscar nada. Los demos anteriores no lo traen y no cambian.
 */
export function MiraComoTeLlega({ folio }: { folio: string }) {
  const demo = useDemo()
  if (!demo?.guiaPanel || demo.previa) return null
  return (
    <div className="rounded-xl border border-brand/50 bg-brand/10 p-4 text-center space-y-2">
      <p className="text-foreground text-sm font-semibold">Tu pedido ya está en la cocina</p>
      <p className="text-secondary text-xs leading-snug">Ábrelo en el panel de {demo.nombre} y míralo como lo vería tu cocina.</p>
      <Link href={`/admin?pedido=${encodeURIComponent(folio)}`} className="inline-flex items-center gap-1 rounded-[var(--radius-md)] bg-brand px-5 py-3 text-xs font-bold uppercase tracking-[0.16em] text-inverse hover:opacity-90">
        Mira cómo te llega este pedido <span aria-hidden>→</span>
      </Link>
    </div>
  )
}
