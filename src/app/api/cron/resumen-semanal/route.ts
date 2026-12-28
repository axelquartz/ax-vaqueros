import { timingSafeEqual } from 'node:crypto'
import { NextRequest, NextResponse } from 'next/server'
import { isServerSupabaseConfigured } from '@/lib/supabase/config'
import { getServerSupabase } from '@/lib/supabase/server'
import { ORDER_COLUMNS, rowToOrder, type OrderRow } from '@/lib/orders/rows'
import { resumenSemanal, semanaCompleta, textoAviso } from '@/lib/orders/ahorro'
import { notifyStaff } from '@/lib/push'
import hours from '@/data/hours.json'

/**
 * Resumen semanal: cada lunes una función programada de Netlify llama aquí y el equipo recibe un aviso con los pedidos, las ventas y el ahorro estimado de la semana pasada.
 * Solo funciona en tiendas con las funciones nuevas (NEXT_PUBLIC_FUNCIONES_NUEVAS=1) y con CRON_SECRET definido; en cualquier otro sitio, como la tienda real de Vaquero's,
 * responde 404 y no hace nada. Sin pedidos esa semana no se manda nada.
 */
const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } })

function autorizado(req: NextRequest): boolean {
  const secreto = process.env.CRON_SECRET
  const recibido = (req.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '')
  if (!secreto || secreto.length < 16 || !recibido) return false
  const a = Buffer.from(secreto), b = Buffer.from(recibido)
  return a.length === b.length && timingSafeEqual(a, b)
}

export async function POST(req: NextRequest) {
  if (process.env.NEXT_PUBLIC_FUNCIONES_NUEVAS !== '1') return json({ error: 'No encontrado' }, 404)
  if (!autorizado(req)) return json({ error: 'Sin acceso' }, 401)
  if (!isServerSupabaseConfigured()) return json({ error: 'No disponible' }, 503)
  const rango = semanaCompleta(Date.now(), hours.timezone)
  const desde = new Date(rango.inicio - 7 * 86_400_000).toISOString()
  const { data, error } = await getServerSupabase().from('orders').select(ORDER_COLUMNS).not('paid_at', 'is', null).gte('created_at', desde).lt('created_at', new Date(rango.fin).toISOString())
  if (error) return json({ error: 'No se pudo leer los pedidos' }, 500)
  const r = resumenSemanal((data as unknown as OrderRow[]).map(rowToOrder), rango)
  if (r.pedidos === 0) return json({ enviado: false, motivo: 'sin pedidos' })
  await notifyStaff(textoAviso(r))
  return json({ enviado: true, semana: rango.etiqueta, pedidos: r.pedidos })
}
