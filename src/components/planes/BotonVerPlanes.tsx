'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useDemo } from '@/lib/demoCliente'

/** Rutas del pedido de prueba: ahí no se ofrece nada más. */
const RUTAS_DE_PEDIDO = /^\/(?:checkout|order)(?:\/|$)/

/**
 * Enlace discreto al final del menú del demo de un prospecto: lleva al comparador de planes con SU menú. No flota ni tapa platillos
 * ni la barra del carrito (va al final del contenido, dentro del espacio que ya deja el pie). No aparece en la vista previa sin publicar ni en el pedido de prueba.
 */
export function BotonVerPlanes() {
  const demo = useDemo()
  const ruta = usePathname() ?? ''
  if (!demo || demo.previa || RUTAS_DE_PEDIDO.test(ruta)) return null
  return (
    <div className="mx-auto w-full max-w-[90vw] px-3 pb-6 pt-8 text-center">
      <Link href="/planes" className="inline-flex items-center gap-1 rounded-full border border-border bg-surface px-4 py-2 text-xs font-semibold text-secondary transition-colors hover:border-border-strong hover:text-foreground">
        Ver cómo se vería con tu marca <span aria-hidden>→</span>
      </Link>
    </div>
  )
}
