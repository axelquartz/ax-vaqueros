'use client'

import { usePathname } from 'next/navigation'
import { useDemo } from '@/lib/demoCliente'
import { URL_EMPEZAR, urlEmpezar } from '@/lib/empezar'

export { URL_EMPEZAR }

/** Rutas del pedido de prueba: ahí el botón no aparece, para no distraer ni tapar nada mientras se prueba el flujo. */
const RUTAS_DE_PEDIDO = /^\/(?:checkout|order)(?:\/|$)/

/**
 * Botón "empezar" de un demo publicado: quien ve su demo puede dar el paso sin esperar a que le escriban. Va en la cinta de arriba (no flota, no compite con la
 * barra del carrito de abajo) y se oculta en el checkout y en el estado del pedido. Abre axrobles.com en otra pestaña, así el demo y el pedido de prueba no se pierden.
 */
export function DemoCta() {
  const ruta = usePathname() ?? ''
  const demo = useDemo()
  if (RUTAS_DE_PEDIDO.test(ruta)) return null
  return (
    <a
      href={urlEmpezar(demo?.nombre)}
      target="_blank"
      rel="noopener"
      aria-label="Quiero esto en mi negocio"
      className="cta-brillo inline-flex shrink-0 items-center gap-1 rounded-full bg-brand px-3.5 py-1.5 text-[11px] font-bold text-inverse shadow-sm transition-[opacity,transform] hover:-translate-y-px hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
    >
      <span aria-hidden className="sm:hidden">Quiero esto →</span>
      <span aria-hidden className="hidden sm:inline">Quiero esto en mi negocio →</span>
    </a>
  )
}
