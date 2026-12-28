import type { Order } from '@/types/order'
import { inRange, isSale, summarize, topProducts } from '@/lib/orders/analytics'

/**
 * Resumen semanal para el restaurante: pedidos de la semana y lo que se ahorró contra las apps de reparto.
 * El ahorro es una ESTIMACIÓN con la misma lógica de la calculadora de axrobles.com: lo que habría cobrado una app (comisión supuesta sobre la comida, sin envío)
 * menos la tarifa de Mercado Pago de cada pago (3.49% + $4, más IVA). No descuenta la mensualidad ni supone que esos pedidos habrían llegado por una app.
 */
export const COMISION_APPS_PCT = 25
export const MERCADO_PAGO = { pct: 3.49, fijo: 4, iva: 16 }

export const tarifaMercadoPago = (monto: number) => (monto * (MERCADO_PAGO.pct / 100) + MERCADO_PAGO.fijo) * (1 + MERCADO_PAGO.iva / 100)

export interface RangoSemana { inicio: number; fin: number; etiqueta: string }

/** Offset (ms) de una zona en un instante: positivo si va adelante de UTC. */
function offsetZona(instante: number, tz: string): number {
  const p = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' }).formatToParts(new Date(instante))
  const n = (t: string) => Number(p.find(x => x.type === t)!.value)
  return Date.UTC(n('year'), n('month') - 1, n('day'), n('hour'), n('minute'), n('second')) - Math.floor(instante / 1000) * 1000
}

/** La última semana COMPLETA (lunes 00:00 a domingo 23:59) en la zona del negocio. */
export function semanaCompleta(ahora: number, tz = 'America/Mexico_City'): RangoSemana {
  const local = new Date(ahora + offsetZona(ahora, tz))            // reloj de pared del negocio, leído como UTC
  const dia = (local.getUTCDay() + 6) % 7                          // 0 = lunes
  const lunesEsta = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate() - dia)
  const inicioLocal = lunesEsta - 7 * 86_400_000
  const alInstante = (pared: number) => pared - offsetZona(pared, tz)
  const f = (t: number) => new Intl.DateTimeFormat('es-MX', { timeZone: 'UTC', day: 'numeric', month: 'short' }).format(new Date(t)).replace('.', '')
  return { inicio: alInstante(inicioLocal), fin: alInstante(lunesEsta), etiqueta: `${f(inicioLocal)} al ${f(lunesEsta - 86_400_000)}` }
}

export interface ResumenSemanal {
  rango: RangoSemana
  pedidos: number
  ventas: number
  ticketPromedio: number
  /** Lo que habría cobrado una app con la comisión supuesta. */
  comisionApps: number
  /** Lo que se pagó de tarifa de Mercado Pago en esos pedidos. */
  tarifaMp: number
  ahorro: number
  comisionPct: number
  ventasSemanaAnterior: number
  /** Cambio de ventas contra la semana anterior; null si no hay base. */
  cambioVentas: number | null
  platilloTop: string | null
}

export function resumenSemanal(orders: Order[], rango: RangoSemana, comisionPct = COMISION_APPS_PCT): ResumenSemanal {
  const semana = inRange(orders, { start: rango.inicio, end: rango.fin })
  const previa = inRange(orders, { start: rango.inicio - 7 * 86_400_000, end: rango.inicio })
  const ventasSemana = semana.filter(isSale)
  const s = summarize(semana), sp = summarize(previa)
  const pct = Math.min(60, Math.max(0, comisionPct))
  const comisionApps = ventasSemana.reduce((t, o) => t + Math.max(0, o.subtotal - (o.discount ?? 0)) * (pct / 100), 0)
  const tarifaMp = ventasSemana.reduce((t, o) => t + tarifaMercadoPago(o.total), 0)
  return {
    rango, pedidos: s.orders, ventas: s.revenue, ticketPromedio: s.avgTicket,
    comisionApps: Math.round(comisionApps), tarifaMp: Math.round(tarifaMp), ahorro: Math.max(0, Math.round(comisionApps - tarifaMp)), comisionPct: pct,
    ventasSemanaAnterior: sp.revenue, cambioVentas: sp.revenue > 0 ? (s.revenue - sp.revenue) / sp.revenue : null,
    platilloTop: topProducts(ventasSemana, 1)[0]?.name ?? null,
  }
}

const mx = (n: number) => `$${Math.round(n).toLocaleString('es-MX')}`

/** Aviso corto (notificación del lunes). */
export function textoAviso(r: ResumenSemanal): { title: string; body: string } {
  return { title: 'Tu resumen de la semana', body: `${r.pedidos} ${r.pedidos === 1 ? 'pedido' : 'pedidos'} · ${mx(r.ventas)} en ventas · ahorro estimado ${mx(r.ahorro)} contra las apps` }
}

/** Mensaje para compartir (WhatsApp, por ejemplo). */
export function textoCompartir(r: ResumenSemanal, negocio: string): string {
  return `Resumen de ${negocio}, semana del ${r.rango.etiqueta}: ${r.pedidos} pedidos directos, ${mx(r.ventas)} en ventas. Ahorro estimado contra las apps (${r.comisionPct}% de comisión): ${mx(r.ahorro)}.`
}
