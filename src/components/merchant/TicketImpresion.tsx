'use client'

import { useEffect } from 'react'
import { armarTicket } from '@/lib/ticket'
import type { Order } from '@/types/order'

/**
 * Ticket del pedido para imprimir en papel angosto (80 mm). Está oculto en pantalla; al imprimir es lo único que sale (ver globals.css).
 * Sirve con cualquier impresora que el navegador vea, incluidas las térmicas con su controlador: no usa ningún servicio externo.
 * `onListo` avisa cuando el diálogo de impresión se cerró.
 */
export function TicketImpresion({ order, negocio, onListo }: { order: Order | null; negocio: string; onListo: () => void }) {
  useEffect(() => {
    if (!order) return
    const html = document.documentElement
    html.classList.add('imprimiendo-ticket')
    const fin = () => { html.classList.remove('imprimiendo-ticket'); window.removeEventListener('afterprint', fin); onListo() }
    window.addEventListener('afterprint', fin)
    // Un instante para que el ticket se pinte antes de abrir el diálogo
    const t = setTimeout(() => window.print(), 60)
    return () => { clearTimeout(t); window.removeEventListener('afterprint', fin); html.classList.remove('imprimiendo-ticket') }
  }, [order, onListo])
  if (!order) return null
  return <pre id="ticket-impresion" aria-hidden>{armarTicket(order, negocio)}</pre>
}
