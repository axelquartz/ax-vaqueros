'use client'

import Link from 'next/link'
import { useState } from 'react'
import { BotonCta } from '@/tienda-muestra/components/Marco'
import { Totales } from '@/tienda-muestra/components/Carrito'
import { useCarritoMuestra } from '@/tienda-muestra/CarritoContext'
import { numeroDePedido, type ResumenCarrito } from '@/tienda-muestra/lib/carrito'
import type { Linea } from '@/tienda-muestra/tipos'

type Paso = 1 | 2 | 3 | 'listo'
const PASOS = ['Tus datos', 'Entrega', 'Pago'] as const
const campo = 'mt-1 w-full rounded-xl border border-border-strong bg-surface px-3 py-2.5 text-base'

/**
 * Pago de muestra en 3 pasos. Nada se guarda ni se envía: los campos viven solo en esta pantalla y se pierden al salir,
 * no hay campos de tarjeta y no existe ningún pedido real. La confirmación lleva un número de ejemplo.
 */
export function Pago() {
  const c = useCarritoMuestra()
  const [paso, setPaso] = useState<Paso>(1)
  const [d, setD] = useState({ nombre: '', correo: '', calle: '', colonia: '', ciudad: '' })
  const [error, setError] = useState('')
  const [confirmado, setConfirmado] = useState<{ numero: string; resumen: ResumenCarrito; lineas: Linea[] } | null>(null)
  const set = (k: keyof typeof d) => (e: React.ChangeEvent<HTMLInputElement>) => setD(x => ({ ...x, [k]: e.target.value }))

  if (paso === 'listo') return confirmado ? <Confirmacion {...confirmado} /> : null
  if (c.resumen.lineas.length === 0 || !c.resumen.envio?.ok) {
    return (
      <div className="py-10 text-center">
        <h1 className="font-display text-3xl font-semibold text-foreground">Primero arma tu carrito</h1>
        <p className="mt-2 text-secondary">Agrega una pieza y escribe tu código postal para cotizar el envío.</p>
        <Link href="/tienda-muestra/carrito" className="mt-5 inline-flex rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-inverse">Ir al carrito</Link>
      </div>
    )
  }
  const avanzar = (e: React.FormEvent) => {
    e.preventDefault()
    if (paso === 1 && !d.nombre.trim()) return setError('Escribe un nombre (puede ser inventado).')
    if (paso === 2 && (!d.calle.trim() || !d.ciudad.trim())) return setError('Completa la calle y la ciudad (pueden ser de ejemplo).')
    setError('')
    if (paso === 3) {
      const resumen = c.resumen, lineas = c.lineas
      setConfirmado({ numero: numeroDePedido(lineas), resumen, lineas }); c.vaciar(); setPaso('listo')
    } else setPaso((paso + 1) as Paso)
  }

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="font-display text-3xl font-semibold text-foreground">Pago de muestra</h1>
      <p className="mt-1 rounded-xl border border-border bg-elevated px-3 py-2 text-sm text-secondary">Escribe lo que quieras: no se guarda ni se envía a ningún lado, y no se cobra nada. No uses datos reales.</p>
      <ol className="mt-5 flex gap-2 text-xs" aria-label="Pasos">
        {PASOS.map((t, i) => <li key={t} aria-current={paso === i + 1 ? 'step' : undefined} className={`flex-1 rounded-full px-2 py-1.5 text-center ${paso === i + 1 ? 'bg-foreground text-inverse' : 'bg-elevated text-secondary'}`}>{i + 1}. {t}</li>)}
      </ol>
      <form onSubmit={avanzar} autoComplete="off" noValidate className="mt-5 space-y-4">
        {paso === 1 && (<>
          <div><label htmlFor="n" className="text-sm font-medium">Nombre</label><input id="n" value={d.nombre} onChange={set('nombre')} autoComplete="off" className={campo} /></div>
          <div><label htmlFor="e" className="text-sm font-medium">Correo (opcional)</label><input id="e" type="email" value={d.correo} onChange={set('correo')} autoComplete="off" className={campo} /></div>
        </>)}
        {paso === 2 && (<>
          <div><label htmlFor="ca" className="text-sm font-medium">Calle y número</label><input id="ca" value={d.calle} onChange={set('calle')} autoComplete="off" className={campo} /></div>
          <div><label htmlFor="co" className="text-sm font-medium">Colonia</label><input id="co" value={d.colonia} onChange={set('colonia')} autoComplete="off" className={campo} /></div>
          <div className="grid grid-cols-[1fr_7rem] gap-3">
            <div><label htmlFor="ci" className="text-sm font-medium">Ciudad</label><input id="ci" value={d.ciudad} onChange={set('ciudad')} autoComplete="off" className={campo} /></div>
            <div><label htmlFor="cp2" className="text-sm font-medium">C. P.</label><input id="cp2" value={c.cp} readOnly aria-readonly className={`${campo} bg-elevated text-secondary`} /></div>
          </div>
          <p className="text-sm text-secondary">{c.resumen.envio?.ok && c.resumen.envio.etiqueta}. Para cambiar el código postal, vuelve al <Link href="/tienda-muestra/carrito" className="underline">carrito</Link>.</p>
        </>)}
        {paso === 3 && (<>
          <fieldset className="rounded-2xl border border-border bg-surface p-4">
            <legend className="px-1 text-sm font-medium">Forma de pago</legend>
            <label className="flex items-start gap-3 text-sm"><input type="radio" checked readOnly className="mt-1 accent-[var(--brand)]" /><span><span className="block font-medium text-foreground">Pago simulado</span><span className="text-secondary">No se piden datos de tarjeta ni se cobra nada. Al pagar verás la confirmación de ejemplo.</span></span></label>
          </fieldset>
          <div className="rounded-2xl border border-border bg-surface p-4"><Totales r={c.resumen} /></div>
        </>)}
        {error && <p role="alert" className="text-sm text-error">{error}</p>}
        <div className="flex gap-3">
          {paso > 1 && <button type="button" onClick={() => { setError(''); setPaso((paso - 1) as Paso) }} className="h-12 rounded-full border border-border-strong px-5 text-sm font-medium">Atrás</button>}
          <button type="submit" className="h-12 flex-1 rounded-full bg-brand text-sm font-semibold text-inverse">{paso === 3 ? 'Pagar (simulado)' : 'Continuar'}</button>
        </div>
      </form>
    </div>
  )
}

function Confirmacion({ numero, resumen }: { numero: string; resumen: ResumenCarrito }) {
  return (
    <div className="mx-auto max-w-xl space-y-5 py-4 text-center">
      <p className="text-sm text-secondary">Pedido de ejemplo</p>
      <h1 className="font-display text-3xl font-semibold text-foreground">¡Listo! Así se vería tu confirmación</h1>
      <p className="font-display text-3xl tracking-wide text-brand-ink" aria-label={`Número de pedido ${numero}`}>{numero}</p>
      <p role="note" className="rounded-xl border border-border bg-elevated px-3 py-2 text-sm text-secondary">Fue una simulación: no se cobró nada, no se creó ningún pedido real y no se guardó ningún dato.</p>
      <div className="rounded-2xl border border-border bg-surface p-4 text-left">
        <ul className="mb-3 space-y-1 text-sm">{resumen.lineas.map(l => <li key={`${l.linea.piezaId}:${l.linea.varianteId}`} className="flex justify-between"><span>{l.linea.cantidad} × {l.nombre} · {l.variante}{l.linea.regalo ? ' · regalo' : ''}</span></li>)}</ul>
        <Totales r={resumen} />
      </div>
      <p className="text-secondary">¿Quieres una tienda así para tu negocio?</p>
      <BotonCta />
      <p><Link href="/tienda-muestra" className="text-sm text-secondary underline underline-offset-2">Volver a la tienda</Link></p>
    </div>
  )
}
