'use client'

import ordersData from '@/data/orders.json'
import { formatStatusTime, statusCopy } from '@/lib/orders/statusCopy'

// Pasos visibles en el tracker (sin 'cancelled')
const TRACKER_STEPS = ['pending', 'confirmed', 'preparing', 'ready', 'delivered']

type Icono = 'recibo' | 'palomita' | 'llama' | 'campana' | 'ruta'
const STEP_META: Record<string, { label: string; icon: Icono }> = {
  pending:   { label: 'Recibido',   icon: 'recibo' },
  confirmed: { label: 'Confirmado', icon: 'palomita' },
  preparing: { label: 'Preparando', icon: 'llama' },
  ready:     { label: 'Listo',      icon: 'campana' },
  delivered: { label: 'Entregado',  icon: 'palomita' },
}

// Para 'delivery', el último paso se llama 'En camino' en vez de 'Listo'
const DELIVERY_OVERRIDES: Partial<Record<string, { label: string; icon: Icono }>> = {
  ready:     { label: 'En camino', icon: 'ruta' },
  delivered: { label: 'Entregado', icon: 'palomita' },
}

/** Íconos de línea fina (en vez de emojis): van con el color de la etapa. */
function IconoPaso({ nombre }: { nombre: Icono }) {
  const trazo = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' } as const
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden {...trazo}>
      {nombre === 'recibo' && <><path d="M6 3h12v18l-3-2-3 2-3-2-3 2z" /><path d="M9 8h6M9 12h6" /></>}
      {nombre === 'palomita' && <path d="m5 12.5 4.5 4.5L19 7.5" />}
      {nombre === 'llama' && <path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 .3 1.2 1 2 2 2.3C11 8.5 11 5.5 12 3z" />}
      {nombre === 'campana' && <><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z" /><path d="M10 20a2 2 0 0 0 4 0" /></>}
      {nombre === 'ruta' && <><circle cx="6" cy="18" r="2" /><circle cx="18" cy="6" r="2" /><path d="M8 18h7a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h7" /></>}
    </svg>
  )
}

interface StatusTrackerProps {
  currentStatus: string
  isDelivery?: boolean
  /** Para el mensaje de la etapa ("¡Listo para recoger!" vs "Va en camino") */
  deliveryMethod?: string
  /** Hora del último cambio de estatus (ISO) */
  updatedAt?: string
}

export function StatusTracker({ currentStatus, isDelivery = false, deliveryMethod = 'pickup', updatedAt }: StatusTrackerProps) {
  const currentIndex = TRACKER_STEPS.indexOf(currentStatus)
  if (currentStatus === 'cancelled') return null

  const copy = statusCopy(currentStatus, deliveryMethod)
  const since = updatedAt ? formatStatusTime(updatedAt) : ''

  return (
    <div className="bg-surface border border-border rounded-xl px-4 py-5 space-y-5">
      <div className="flex items-start justify-between">
        {TRACKER_STEPS.map((stepId, i) => {
          const done   = i < currentIndex
          const active = i === currentIndex
          const meta   = (isDelivery ? DELIVERY_OVERRIDES[stepId] : undefined) ?? STEP_META[stepId]
          const statusConfig = ordersData.statuses.find(s => s.id === stepId)

          return (
            <div key={stepId} className="flex items-start flex-1 last:flex-none">
              {/* Paso */}
              <div className="flex flex-col items-center gap-1.5" aria-current={active ? 'step' : undefined}>
                <div className="relative">
                  {/* La etapa actual "respira" mientras el pedido sigue en curso */}
                  {active && stepId !== 'delivered' && (
                    <span aria-hidden className="absolute inset-0 rounded-full bg-brand/40 animate-status-pulse" />
                  )}
                  <div
                    // key: al cambiar de etapa el círculo se vuelve a montar y hace "pop"
                    key={active ? `active-${currentStatus}` : stepId}
                    className={[
                      'relative w-8 h-8 rounded-full flex items-center justify-center text-sm border transition-colors',
                      done   ? `bg-${statusConfig?.color ?? 'brand'}/20 border-${statusConfig?.color ?? 'brand'}/40 text-${statusConfig?.color ?? 'brand'}` : '',
                      active ? 'bg-brand/15 border-brand text-brand-ink animate-success-pop' : '',
                      !done && !active ? 'bg-elevated border-border text-muted' : '',
                    ].join(' ')}
                  >
                    {done ? <IconoPaso nombre="palomita" /> : <IconoPaso nombre={meta.icon} />}
                  </div>
                </div>
                <span className={`text-center leading-tight ${
                  active ? 'text-foreground font-medium' : 'text-muted'
                } text-xs`} style={{ maxWidth: 52 }}>
                  {meta.label}
                </span>
              </div>

              {/* Línea conectora */}
              {i < TRACKER_STEPS.length - 1 && (
                <div className={[
                  'flex-1 h-px mt-4 mx-1 transition-colors duration-500',
                  i < currentIndex ? 'bg-brand' : 'bg-border',
                ].join(' ')} />
              )}
            </div>
          )
        })}
      </div>

      {/* Qué significa la etapa actual y desde cuándo */}
      <div key={currentStatus} className="text-center space-y-1 animate-fade-up">
        <p className="text-foreground text-base font-semibold">{copy.title}</p>
        <p className="text-secondary text-sm">{copy.detail}</p>
        {since && <p className="text-muted text-xs tabular">Desde las {since}</p>}
      </div>
    </div>
  )
}
