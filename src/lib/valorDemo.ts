import type { CanalHoy } from '@/lib/demoPaquete'
import type { MenuData } from '@/types/menu'

/**
 * Recuadro de valor de los demos nuevos: según cómo pide hoy el negocio, qué gana con un pedido directo. Todo lo que lleva cifras es un ESTIMADO y lo dice.
 * El ahorro usa la misma fórmula de la calculadora de axrobles.com: una comisión supuesta de las apps menos la tarifa de Mercado Pago (3.49% + $4, más IVA).
 */
export const COMISION_APPS_SUPUESTA = 25
export const TARJETA = { pct: 3.49, fijo: 4, iva: 16 }

const mx = (n: number) => `$${Math.round(n).toLocaleString('es-MX')}`

/** Precio típico del menú: la mediana de los platillos disponibles con precio (null si no hay). */
export function ticketTipico(menu: Pick<MenuData, 'products'> | undefined | null): number | null {
  const precios = (menu?.products ?? []).filter(p => p.available && p.price > 0).map(p => p.price).sort((a, b) => a - b)
  if (precios.length === 0) return null
  const m = precios.length >> 1
  return Math.round(precios.length % 2 ? precios[m] : (precios[m - 1] + precios[m]) / 2)
}

export function ahorroPorPedido(ticket: number, pct = COMISION_APPS_SUPUESTA) {
  const comision = (ticket * pct) / 100
  const tarifa = (ticket * (TARJETA.pct / 100) + TARJETA.fijo) * (1 + TARJETA.iva / 100)
  return { comision: Math.round(comision), tarifa: Math.round(tarifa), ahorro: Math.max(0, Math.round(comision - tarifa)) }
}

export interface ValorDemo { titulo: string; texto: string; nota?: string }

/** El recuadro según el canal, o null si no hay dato o no alcanza para una cifra honesta. */
export function valorDelDemo(canal: CanalHoy | undefined, menu: Pick<MenuData, 'products'> | undefined | null, menuSimulado = false): ValorDemo | null {
  if (canal === 'apps') {
    const ticket = ticketTipico(menu)
    if (!ticket) return null
    const a = ahorroPorPedido(ticket)
    if (a.ahorro <= 0) return null
    return {
      titulo: 'Lo que se va en comisión',
      texto: `En un pedido de ${mx(ticket)} (el precio típico de tu menú), una app con ${COMISION_APPS_SUPUESTA}% de comisión se queda ${mx(a.comision)}. Pidiendo directo pagas unos ${mx(a.tarifa)} de tarjeta. Ahorro estimado: unos ${mx(a.ahorro)} por pedido.`,
      nota: `Estimado: supone ${COMISION_APPS_SUPUESTA}% de comisión y la tarifa de Mercado Pago (${TARJETA.pct}% + $${TARJETA.fijo} + IVA). Tu comisión real puede ser distinta.${menuSimulado ? ' Con precios de ejemplo.' : ''}`,
    }
  }
  if (canal === 'whatsapp') return { titulo: 'Pedidos completos, sin ir y venir', texto: 'Tu cliente elige sus opciones, escribe su dirección y paga; el pedido te llega completo a tu pantalla. Sin mensajes de ida y vuelta preguntando cómo lo quiere o a dónde se lo llevas.' }
  if (canal === 'ninguno') return { titulo: 'Tus clientes piden directo desde tu Instagram', texto: 'Pon la liga de tu tienda en tu perfil y en tus historias: tus clientes ven el menú y piden ahí mismo, sin escribirte para preguntar.' }
  return null
}

const TZ = 'America/Mexico_City'
/** "Esta muestra está disponible hasta el 26 de enero" (con el año si no es el actual); null si la fecha no sirve o ya pasó. */
export function textoVencimiento(vence: string | undefined, ahora = Date.now()): string | null {
  const t = vence ? Date.parse(vence) : NaN
  if (Number.isNaN(t) || t <= ahora) return null
  const año = (x: number) => new Intl.DateTimeFormat('es-MX', { timeZone: TZ, year: 'numeric' }).format(new Date(x))
  const dia = new Intl.DateTimeFormat('es-MX', { timeZone: TZ, day: 'numeric', month: 'long' }).format(new Date(t))
  return `Esta muestra está disponible hasta el ${dia}${año(t) !== año(ahora) ? ` de ${año(t)}` : ''}`
}
