'use client'

import { usePathname } from 'next/navigation'

/** Dirección a la que manda el botón de los demos de prospectos. */
export const URL_EMPEZAR = 'https://axrobles.com/empezar'

/** Rutas del pedido de prueba: ahí el botón no aparece, para no distraer ni tapar nada mientras se prueba el flujo. */
const RUTAS_DE_PEDIDO = /^\/(?:checkout|order)(?:\/|$)/

/**
 * Botón "empezar" de un demo publicado: quien ve su demo puede dar el paso sin esperar a que le escriban. Va en la cinta de arriba (no flota, no compite con la
 * barra del carrito de abajo) y se oculta en el checkout y en el estado del pedido. Abre axrobles.com en otra pestaña, así el demo y el pedido de prueba no se pierden.
 */
export function DemoCta() {
  const ruta = usePathname() ?? ''
  if (RUTAS_DE_PEDIDO.test(ruta)) return null
  return (
    <a
      href={URL_EMPEZAR}
      target="_blank"
      rel="noopener"
      className="inline-flex items-center gap-1 rounded-full bg-brand px-3.5 py-1.5 text-xs font-bold text-inverse shadow-sm transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
    >
      Quiero esto en mi negocio <span aria-hidden>→</span>
    </a>
  )
}
