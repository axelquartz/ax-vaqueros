'use client'
import { NOMBRE } from '@/lib/negocio'

import { useNegocio } from '@/lib/demoCliente'
import type { ReactNode } from 'react'
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { useNow } from '@/hooks/useNow'
import { useOrders } from '@/hooks/useOrders'
import { clearRepositoryError, getOrderRepository, getRepositoryError, subscribeRepositoryError } from '@/lib/orders/repository'
import { ACTIVE_STATUSES, statusLabel, type OrderStatusId } from '@/lib/orders/status'
import { OrderCard } from './OrderCard'
import dynamic from 'next/dynamic'
import { useRiders } from '@/hooks/useRiders'
import type { Order } from '@/types/order'

// Leaflet toca `window`: el mapa solo se carga en el navegador
const LiveRidersMap = dynamic(() => import('./LiveRidersMap').then(m => m.LiveRidersMap), { ssr: false })

type Tab = 'active' | 'delivered' | 'cancelled'

const TABS: { id: Tab; label: string }[] = [
  { id: 'active',    label: 'Activos' },
  { id: 'delivered', label: 'Entregados hoy' },
  { id: 'cancelled', label: 'Cancelados hoy' },
]

const COLUMN_TITLE: Partial<Record<OrderStatusId, string>> = {
  pending:   'Nuevos',
  confirmed: 'Confirmados',
  preparing: 'Preparando',
  ready:     'Listos',
}

const byOldest = (a: Order, b: Order) => a.createdAt.localeCompare(b.createdAt)
const byNewest = (a: Order, b: Order) => b.updatedAt.localeCompare(a.updatedAt)

/** Campanita de dos tonos con Web Audio (sin archivos) */
function playChime(ctx: AudioContext) {
  const t = ctx.currentTime
  ;[880, 1320].forEach((freq, i) => {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.frequency.value = freq
    osc.type = 'sine'
    gain.gain.setValueAtTime(0.0001, t + i * 0.18)
    gain.gain.exponentialRampToValueAtTime(0.25, t + i * 0.18 + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.18 + 0.35)
    osc.connect(gain).connect(ctx.destination)
    osc.start(t + i * 0.18)
    osc.stop(t + i * 0.18 + 0.4)
  })
}

import { TicketImpresion } from '@/components/merchant/TicketImpresion'
import { GuiaPedidoPanel, folioDeLaLiga } from '@/components/merchant/GuiaPedidoPanel'
import { FUNCIONES_NUEVAS } from '@/lib/funciones'

export function MerchantPanel({ toolbar }: { toolbar?: ReactNode }) {
  const business = useNegocio()
  const orders = useOrders()
  const now = useNow()
  const riders = useRiders()
  const [tab, setTab] = useState<Tab>('active')
  const [error, setError] = useState<string | null>(null)

  // ── Pedidos nuevos: resaltado + sonido opcional
  const seen = useRef<Set<string> | null>(null)
  const [newIds, setNewIds] = useState<Set<string>>(() => new Set())
  const [soundOn, setSoundOn] = useState(false)
  const audio = useRef<AudioContext | null>(null)
  // ── Ticket imprimible: a mano desde cada pedido, o solo al llegar uno nuevo si el dueño lo activa (se recuerda en este navegador)
  const [ticket, setTicket] = useState<Order | null>(null)
  const cola = useRef<Order[]>([])
  const [autoTicket, setAutoTicket] = useState(false)
  useEffect(() => { try { setAutoTicket(localStorage.getItem('ax_auto_ticket') === '1') } catch { /* sin almacenamiento */ } }, [])
  const alternarAuto = () => setAutoTicket(a => { const n = !a; try { localStorage.setItem('ax_auto_ticket', n ? '1' : '0') } catch { /* nada */ } return n })
  const imprimir = (o: Order) => { if (ticket) cola.current.push(o); else setTicket(o) }
  const ticketListo = useCallback(() => setTicket(cola.current.shift() ?? null), [])

  useEffect(() => {
    if (orders.length === 0) return
    if (seen.current === null) {           // primera carga: nada es "nuevo"
      seen.current = new Set(orders.map(o => o.id))
      return
    }
    const arrived = orders.filter(o => !seen.current!.has(o.id))
    if (arrived.length === 0) return
    arrived.forEach(o => seen.current!.add(o.id))
    setNewIds(prev => new Set([...prev, ...arrived.map(o => o.id)]))
    if (soundOn && audio.current) playChime(audio.current)
    if (FUNCIONES_NUEVAS && autoTicket) arrived.forEach(o => imprimir(o))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orders, soundOn])

  // Demo con recorrido guiado: el pedido de la liga (?pedido=…) aparece resaltado
  useEffect(() => {
    const f = folioDeLaLiga(window.location.search)
    if (f && orders.some(o => o.id === f)) setNewIds(prev => (prev.has(f) ? prev : new Set([...prev, f])))
  }, [orders])

  const toggleSound = async () => {
    const next = !soundOn
    if (next) {
      // El navegador solo permite audio tras un gesto del usuario: se crea aquí
      audio.current ??= new AudioContext()
      await audio.current.resume()
      playChime(audio.current)
    }
    // Sin persistir: el navegador exige un toque por carga para reproducir audio
    setSoundOn(next)
  }

  // ── Datos derivados
  const active    = useMemo(() => orders.filter(o => ACTIVE_STATUSES.includes(o.status as OrderStatusId)).sort(byOldest), [orders])
  // Historial del turno: solo lo cerrado hoy (el resto vive en el dashboard)
  const dayStart  = useMemo(() => { const d = new Date(now); d.setHours(0, 0, 0, 0); return d.toISOString() }, [now])
  const delivered = useMemo(() => orders.filter(o => o.status === 'delivered' && o.updatedAt >= dayStart).sort(byNewest), [orders, dayStart])
  const cancelled = useMemo(() => orders.filter(o => o.status === 'cancelled' && o.updatedAt >= dayStart).sort(byNewest), [orders, dayStart])
  const onTheWay = useMemo(() => orders.filter(o => o.deliveryMethod === 'delivery' && o.status === 'ready'), [orders])
  const pendingCount = active.filter(o => o.status === 'pending').length
  const counts: Record<Tab, number> = { active: active.length, delivered: delivered.length, cancelled: cancelled.length }

  // Pestaña del navegador: "(2) Pedidos" cuando hay nuevos sin confirmar
  useEffect(() => {
    document.title = `${pendingCount > 0 ? `(${pendingCount}) ` : ''}Pedidos — ${NOMBRE}`
  }, [pendingCount])

  // ── Acciones
  const act = (fn: () => void) => {
    try { fn(); setError(null) } catch (e) { setError(e instanceof Error ? e.message : 'No se pudo actualizar el pedido') }
  }
  const advance = (id: string, to: OrderStatusId) => act(() => {
    getOrderRepository().updateStatus(id, to)
    setNewIds(prev => { const n = new Set(prev); n.delete(id); return n })
  })
  const cancel = (id: string) => act(() => { getOrderRepository().updateStatus(id, 'cancelled') })

  const [toast, setToast] = useState<string | null>(null)
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 3000)
    return () => clearTimeout(t)
  }, [toast])
  const assign = async (id: string, riderId: string | null) => {
    const ok = await getOrderRepository().assignRider?.(id, riderId)
    if (!ok) return
    const name = riders.find(r => r.userId === riderId)?.name || 'Repartidor'
    setToast(riderId ? `${id} asignado a ${name}` : `${id} sin repartidor`)
  }

  const card = (o: Order) => (
    <OrderCard key={o.id} order={o} now={now} isNew={newIds.has(o.id)} onAdvance={advance} onCancel={cancel} riders={riders} onAssign={assign} onPrint={FUNCIONES_NUEVAS ? imprimir : undefined} />
  )

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-5">
      <SyncError />
      <GuiaPedidoPanel orders={orders} />

      {/* Encabezado */}
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[1.625rem] font-bold leading-none text-foreground">Pedidos</h1>
          <p className="text-muted text-sm mt-1.5" aria-live="polite">
            {pendingCount > 0
              ? `${pendingCount} ${pendingCount === 1 ? 'pedido nuevo' : 'pedidos nuevos'} por confirmar`
              : 'Sin pedidos nuevos'}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2">
        {toolbar}
        <button
          type="button"
          onClick={toggleSound}
          aria-pressed={soundOn}
          className={[
            'shrink-0 min-h-10 px-4 rounded-full text-sm font-medium border transition-colors',
            soundOn ? 'bg-brand/10 border-brand/40 text-brand-ink' : 'bg-surface border-border text-secondary hover:border-border-strong',
          ].join(' ')}
        >
          {soundOn ? 'Sonido activado' : 'Activar sonido'}
        </button>
        {FUNCIONES_NUEVAS && (
          <button
            type="button"
            onClick={alternarAuto}
            aria-pressed={autoTicket}
            title="Abre la impresión de cada pedido nuevo. Para que salga sin preguntar, abre el navegador con la opción de impresión directa (kiosco)."
            className={[
              'shrink-0 min-h-10 px-4 rounded-full text-sm font-medium border transition-colors',
              autoTicket ? 'bg-brand/10 border-brand/40 text-brand-ink' : 'bg-surface border-border text-secondary hover:border-border-strong',
            ].join(' ')}
          >
            {autoTicket ? 'Ticket automático: sí' : 'Ticket automático: no'}
          </button>
        )}
        </div>
      </div>

      {onTheWay.length > 0 && <LiveRidersMap orders={onTheWay} riders={riders} now={now} />}

      {/* Pestañas */}
      <div role="tablist" aria-label="Estado de los pedidos" className="flex gap-1 p-1 bg-surface border border-border rounded-full w-fit max-w-full overflow-x-auto no-scrollbar">
        {TABS.map(t => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={[
              'shrink-0 min-h-10 px-4 rounded-full text-sm font-medium transition-colors',
              tab === t.id ? 'bg-elevated text-foreground' : 'text-muted hover:text-foreground',
            ].join(' ')}
          >
            {t.label} <span className="tabular text-muted">{counts[t.id]}</span>
          </button>
        ))}
      </div>

      {error && (
        <p role="alert" className="text-error text-sm bg-error/10 border border-error/25 rounded-lg px-3 py-2">{error}</p>
      )}

      {/* Activos: columnas por estatus (apiladas en móvil) */}
      {tab === 'active' && (
        active.length === 0 ? (
          <p className="text-muted text-sm py-16 text-center">No hay pedidos activos. Los nuevos aparecerán aquí.</p>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4 items-start">
            {ACTIVE_STATUSES.map(status => {
              const column = active.filter(o => o.status === status)
              return (
                <section key={status} aria-label={COLUMN_TITLE[status]} className="space-y-3">
                  <h2 className="flex items-baseline justify-between text-sm font-semibold text-secondary">
                    {COLUMN_TITLE[status]}
                    <span className="tabular text-muted font-normal">{column.length}</span>
                  </h2>
                  {column.length === 0
                    ? <p className="text-muted text-xs border border-dashed border-border rounded-2xl px-4 py-6 text-center">Sin pedidos</p>
                    : column.map(card)}
                </section>
              )
            })}
          </div>
        )
      )}

      {/* Historial */}
      {tab !== 'active' && (() => {
        const list = tab === 'delivered' ? delivered : cancelled
        return list.length === 0 ? (
          <p className="text-muted text-sm py-16 text-center">
            {tab === 'delivered' ? 'Aún no hay pedidos entregados hoy.' : 'No hay pedidos cancelados hoy.'}
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3 items-start">{list.map(card)}</div>
        )
      })()}

      {toast && (
        <div role="status" className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 rounded-full border border-border bg-elevated px-4 py-2.5 text-sm text-foreground shadow-lg animate-fade-up">
          ✓ {toast}
        </div>
      )}

      <p className="sr-only" aria-live="assertive">
        {newIds.size > 0 ? `Llegó un pedido nuevo. ${statusLabel('pending')}.` : ''}
      </p>
      {FUNCIONES_NUEVAS && <TicketImpresion order={ticket} negocio={business.name} onListo={ticketListo} />}
    </div>
  )
}

/** Aviso cuando falla la conexión con la base de datos (el cambio ya se revirtió) */
function SyncError() {
  const message = useSyncExternalStore(subscribeRepositoryError, getRepositoryError, () => null)
  if (!message) return null
  return (
    <div role="alert" className="flex items-center justify-between gap-3 rounded-xl border border-error/40 bg-error/10 px-4 py-3">
      <p className="text-error text-sm">{message}</p>
      <button type="button" onClick={clearRepositoryError} className="min-h-10 px-2 text-sm text-muted hover:text-foreground">
        Cerrar
      </button>
    </div>
  )
}
