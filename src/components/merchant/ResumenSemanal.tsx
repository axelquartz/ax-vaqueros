'use client'

import { useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import { useOrders } from '@/hooks/useOrders'
import { useNegocio } from '@/lib/demoCliente'
import { COMISION_APPS_PCT, resumenSemanal, semanaCompleta, textoCompartir } from '@/lib/orders/ahorro'
import hours from '@/data/hours.json'

const sinSuscripcion = () => () => {}
const mx = (n: number) => `$${Math.round(n).toLocaleString('es-MX')}`
const CLAVE = 'ax_comision_apps'

/**
 * Tarjeta del panel: lo que pasó la semana pasada (lunes a domingo) y cuánto se ahorró contra las apps de reparto.
 * El ahorro es un ESTIMADO con una comisión supuesta que el dueño puede ajustar (se recuerda en este navegador). Cada lunes llega el mismo resumen como aviso.
 */
export function ResumenSemanal() {
  const orders = useOrders()
  const negocio = useNegocio()
  const [pct, setPct] = useState(COMISION_APPS_PCT)
  // Leer lo guardado en el navegador solo se puede después de montar (en el servidor no existe): por eso va en un efecto.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { try { const v = Number(localStorage.getItem(CLAVE)); if (v >= 5 && v <= 40) setPct(v) } catch { /* sin almacenamiento */ } }, [])
  const cambiar = (v: number) => { const n = Math.min(40, Math.max(5, Math.round(v) || COMISION_APPS_PCT)); setPct(n); try { localStorage.setItem(CLAVE, String(n)) } catch { /* nada */ } }

  // La hora se lee con useSyncExternalStore (redondeada al minuto, para que sea estable): así no se lee la hora durante el prerender del servidor.
  const ahora = useSyncExternalStore(sinSuscripcion, () => Math.floor(Date.now() / 60_000) * 60_000, () => 0)
  const r = useMemo(() => resumenSemanal(orders, semanaCompleta(ahora, hours.timezone), pct), [orders, pct, ahora])
  const compartir = () => window.open(`https://wa.me/?text=${encodeURIComponent(textoCompartir(r, negocio.name))}`, '_blank', 'noopener')

  return (
    <section aria-label="Resumen de la semana" className="max-w-6xl mx-auto px-4 mt-6">
      <div className="bg-surface border border-border rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2 className="font-display text-xl font-bold text-foreground">Tu semana</h2>
          <p className="text-muted text-xs">{r.rango.etiqueta}</p>
        </div>
        {r.pedidos === 0 ? (
          <p className="mt-3 text-sm text-secondary">Esa semana no entraron pedidos por tu tienda. Comparte tu liga y tu QR para empezar a ver aquí tus ventas y tu ahorro.</p>
        ) : (
          <>
            <div className="mt-3 grid grid-cols-3 gap-3">
              <Cifra etiqueta="Pedidos" valor={String(r.pedidos)} />
              <Cifra etiqueta="Ventas" valor={mx(r.ventas)} nota={r.cambioVentas === null ? undefined : `${r.cambioVentas >= 0 ? '▲' : '▼'} ${Math.abs(Math.round(r.cambioVentas * 100))}% vs. la semana anterior`} />
              <Cifra etiqueta="Ahorro estimado" valor={mx(r.ahorro)} fuerte />
            </div>
            <p className="mt-3 text-xs leading-relaxed text-secondary">
              Con una comisión de {pct}%, una app habría cobrado {mx(r.comisionApps)} por estos pedidos. Pagaste {mx(r.tarifaMp)} de tarifa de Mercado Pago. {r.platilloTop ? `Lo más pedido: ${r.platilloTop}.` : ''}
            </p>
          </>
        )}
        <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-muted">
          <label className="flex items-center gap-1.5">Comisión de las apps que pagabas
            <input type="number" min={5} max={40} value={pct} onChange={e => cambiar(Number(e.target.value))} aria-label="Comisión de las apps en porcentaje" className="w-14 rounded-md border border-border bg-elevated px-1.5 py-0.5 text-foreground" /> %
          </label>
          {r.pedidos > 0 && <button type="button" onClick={compartir} className="rounded-full border border-border px-3 py-1 font-semibold text-secondary hover:border-border-strong hover:text-foreground">Compartir por WhatsApp</button>}
        </div>
        <p className="mt-2 text-[11px] text-muted">Es un estimado: no descuenta tu mensualidad ni asegura que esos pedidos habrían llegado por una app.</p>
      </div>
    </section>
  )
}

function Cifra({ etiqueta, valor, nota, fuerte }: { etiqueta: string; valor: string; nota?: string; fuerte?: boolean }) {
  return (
    <div>
      <p className="text-muted text-xs">{etiqueta}</p>
      <p className={`font-display text-2xl font-bold leading-tight tabular ${fuerte ? 'text-brand-ink' : 'text-foreground'}`}>{valor}</p>
      {nota && <p className="text-muted text-[11px] leading-tight">{nota}</p>}
    </div>
  )
}
