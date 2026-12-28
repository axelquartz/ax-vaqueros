import type { Order } from '@/types/order'

/** Caracteres por línea del ticket (papel de 80 mm con letra chica de máquina de escribir). */
export const ANCHO_TICKET = 40

const MX = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 })
const dinero = (n: number) => MX.format(n).replace(/\s/g, '')
const METODO: Record<string, string> = { pickup: 'RECOGER EN MOSTRADOR', table: 'MESA', delivery: 'DOMICILIO' }

/** Parte un texto en líneas de máximo `ancho` caracteres sin cortar palabras. */
export function envolver(texto: string, ancho = ANCHO_TICKET, sangria = ''): string[] {
  const out: string[] = []
  let linea = ''
  for (const palabra of texto.split(/\s+/).filter(Boolean)) {
    const prueba = linea ? `${linea} ${palabra}` : palabra
    if (prueba.length + sangria.length > ancho && linea) { out.push(sangria + linea); linea = palabra } else linea = prueba
  }
  if (linea) out.push(sangria + linea)
  return out
}

const derecha = (izq: string, der: string, ancho = ANCHO_TICKET) => izq.slice(0, Math.max(0, ancho - der.length - 1)).padEnd(ancho - der.length, ' ') + der
const centro = (t: string, ancho = ANCHO_TICKET) => ' '.repeat(Math.max(0, Math.floor((ancho - t.length) / 2))) + t
const raya = (c = '-', ancho = ANCHO_TICKET) => c.repeat(ancho)

/** Texto del ticket de cocina de un pedido, listo para imprimir en papel angosto: folio, hora, tipo, cliente, platillos con sus opciones y totales. */
export function armarTicket(order: Order, negocio: string, opciones: { etiquetas?: Record<string, Record<string, string>> } = {}): string {
  const fecha = new Date(order.createdAt)
  const hora = Number.isFinite(fecha.getTime()) ? fecha.toLocaleString('es-MX', { timeZone: 'America/Mexico_City', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }) : ''
  const c = order.customer
  const l: string[] = [centro(negocio.toUpperCase().slice(0, ANCHO_TICKET)), centro('PEDIDO ' + order.id), centro(hora), raya('=')]
  l.push(METODO[order.deliveryMethod] ?? order.deliveryMethod.toUpperCase())
  if (order.deliveryMethod === 'table' && c.tableNumber) l.push(`Mesa ${c.tableNumber}`)
  if (c.name) l.push(...envolver(`Cliente: ${c.name}`))
  if (c.phone) l.push(`Tel: ${c.phone}`)
  if (order.deliveryMethod === 'delivery' && c.address) l.push(...envolver(`Entregar en: ${c.address}`))
  l.push(raya())
  for (const it of order.items) {
    l.push(derecha(`${it.quantity} x ${it.name}`, dinero(it.subtotal)))
    for (const [grupo, valor] of Object.entries(it.variants ?? {})) if (valor) l.push(...envolver(`${opciones.etiquetas?.[grupo]?.[valor] ?? valor}`, ANCHO_TICKET, '   + '))
  }
  l.push(raya())
  l.push(derecha('Subtotal', dinero(order.subtotal)))
  if (order.deliveryFee) l.push(derecha('Envío', dinero(order.deliveryFee)))
  if (order.discount) l.push(derecha(order.promoName ? `Descuento (${order.promoName})` : 'Descuento', '-' + dinero(order.discount)))
  l.push(derecha('TOTAL', dinero(order.total)))
  if (c.notes?.trim()) l.push(raya(), 'NOTAS:', ...envolver(c.notes.trim()))
  l.push(raya('='), centro('Gracias'))
  return l.join('\n')
}
