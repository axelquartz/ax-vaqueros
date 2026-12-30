'use client'

import Link from 'next/link'
import { useState } from 'react'
import { BotonCta } from '@/tienda-muestra/components/Marco'
import { Totales } from '@/tienda-muestra/components/Carrito'
import { useCarritoMuestra } from '@/tienda-muestra/CarritoContext'
import { numeroDePedido, type ResumenCarrito } from '@/tienda-muestra/lib/carrito'
import { palabrasDe, useTienda } from '@/tienda-muestra/TiendaContext'
import { BTN_LINEA, BTN_PRIMARIO, CAMPO, ENLACE, ETIQUETA, TITULO } from '@/tienda-muestra/estilos'
import type { Linea } from '@/tienda-muestra/tipos'

type Paso = 1 | 2 | 3 | 'listo'
const PASOS = ['Tus datos', 'Entrega', 'Pago'] as const
const campo = CAMPO

/**
 * Pago de muestra en 3 pasos. Nada se guarda ni se envía: los campos viven solo en esta pantalla y se pierden al salir,
 * no hay campos de tarjeta y no existe ningún pedido real. La confirmación lleva un número de ejemplo.
 */
export function Pago() {
  const c = useCarritoMuestra()
  const { base, marca } = useTienda()
  const [paso, setPaso] = useState<Paso>(1)
  const [d, setD] = useState({ nombre: '', correo: '', calle: '', colonia: '', ciudad: '' })
  const [error, setError] = useState('')
  const [confirmado, setConfirmado] = useState<{ numero: string; resumen: ResumenCarrito; lineas: Linea[] } | null>(null)
  const set = (k: keyof typeof d) => (e: React.ChangeEvent<HTMLInputElement>) => setD(x => ({ ...x, [k]: e.target.value }))

  if (paso === 'listo') return confirmado ? <Confirmacion {...confirmado} /> : null
  if (c.resumen.lineas.length === 0 || !c.resumen.envio?.ok) {
    return (
      <div className="axj-rise py-16 text-center">
        <h1 className={`${TITULO} text-5xl`}>Primero arma tu carrito</h1>
        <p className="mt-4 text-sm text-secondary">Agrega {palabrasDe(marca.unidad).un} {palabrasDe(marca.unidad).uno} y escribe tu código postal para cotizar el envío.</p>
        <Link href={`${base}/carrito`} className={`${BTN_PRIMARIO} mt-8`}>Ir al carrito</Link>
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
      setConfirmado({ numero: numeroDePedido(lineas, marca.pedidoPrefijo), resumen, lineas }); c.vaciar(); setPaso('listo')
    } else setPaso((paso + 1) as Paso)
  }

  return (
    <div className="axj-rise mx-auto max-w-xl">
      <h1 className={`${TITULO} text-5xl`}>Pago de muestra</h1>
      <p className="mt-4 border-l border-foreground pl-4 text-sm leading-relaxed text-secondary">Escribe lo que quieras: no se guarda ni se envía a ningún lado, y no se cobra nada. No uses datos reales.</p>
      <p className="mt-3 text-sm text-secondary"><span className="font-semibold text-foreground">Compras como invitado:</span> no necesitas crear una cuenta ni registrarte.</p>
      <ol className="mt-10 flex gap-6 border-b border-border pb-3" aria-label="Pasos">
        {PASOS.map((t, i) => <li key={t} aria-current={paso === i + 1 ? 'step' : undefined} className={`${ETIQUETA} ${paso === i + 1 ? '!text-foreground underline underline-offset-[10px]' : ''}`}>{i + 1}. {t}</li>)}
      </ol>
      <form onSubmit={avanzar} autoComplete="off" noValidate className="mt-10 space-y-7">
        {paso === 1 && (<>
          <div><label htmlFor="n" className={ETIQUETA}>Nombre</label><input id="n" value={d.nombre} onChange={set('nombre')} autoComplete="off" className={campo} /></div>
          <div><label htmlFor="e" className={ETIQUETA}>Correo (opcional)</label><input id="e" type="email" value={d.correo} onChange={set('correo')} autoComplete="off" className={campo} /></div>
        </>)}
        {paso === 2 && (<>
          <div><label htmlFor="ca" className={ETIQUETA}>Calle y número</label><input id="ca" value={d.calle} onChange={set('calle')} autoComplete="off" className={campo} /></div>
          <div><label htmlFor="co" className={ETIQUETA}>Colonia</label><input id="co" value={d.colonia} onChange={set('colonia')} autoComplete="off" className={campo} /></div>
          <div className="grid grid-cols-[1fr_7rem] gap-3">
            <div><label htmlFor="ci" className={ETIQUETA}>Ciudad</label><input id="ci" value={d.ciudad} onChange={set('ciudad')} autoComplete="off" className={campo} /></div>
            <div><label htmlFor="cp2" className={ETIQUETA}>C. P.</label><input id="cp2" value={c.cp} readOnly aria-readonly className={`${campo} text-secondary`} /></div>
          </div>
          <p className="text-sm text-secondary">{c.resumen.envio?.ok && c.resumen.envio.etiqueta}. Para cambiar el código postal, vuelve al <Link href={`${base}/carrito`} className="underline">carrito</Link>.</p>
        </>)}
        {paso === 3 && (<>
          <fieldset className="border-t border-border pt-5">
            <legend className={`${ETIQUETA} pr-3`}>Forma de pago</legend>
            <label className="flex items-start gap-3 text-sm"><input type="radio" checked readOnly className="mt-1 accent-[var(--text)]" /><span><span className="block font-medium text-foreground">Pago simulado</span><span className="text-secondary">No se piden datos de tarjeta ni se cobra nada. Al pagar verás la confirmación de ejemplo.</span></span></label>
          </fieldset>
          <div className="border-t border-border pt-5"><Totales r={c.resumen} /></div>
        </>)}
        {error && <p role="alert" className="text-sm text-error">{error}</p>}
        <div className="flex gap-3">
          {paso > 1 && <button type="button" onClick={() => { setError(''); setPaso((paso - 1) as Paso) }} className={BTN_LINEA}>Atrás</button>}
          <button type="submit" className={`${BTN_PRIMARIO} flex-1`}>{paso === 3 ? 'Pagar (simulado)' : 'Continuar'}</button>
        </div>
      </form>
    </div>
  )
}

function Confirmacion({ numero, resumen }: { numero: string; resumen: ResumenCarrito }) {
  const { base } = useTienda()
  return (
    <div className="axj-rise mx-auto max-w-xl space-y-7 py-4 text-center">
      <p className={ETIQUETA}>Pedido de ejemplo</p>
      <h1 className={`${TITULO} text-5xl`}>Así se vería tu confirmación</h1>
      <p className="font-display text-4xl font-bold tracking-[0.1em] text-foreground" aria-label={`Número de pedido ${numero}`}>{numero}</p>
      <p role="note" className="border-l border-foreground pl-4 text-left text-sm leading-relaxed text-secondary">Fue una simulación: no se cobró nada, no se creó ningún pedido real y no se guardó ningún dato.</p>
      <div className="border-t border-border pt-5 text-left">
        <ul className="mb-3 space-y-1 text-sm">{resumen.lineas.map(l => <li key={`${l.linea.piezaId}:${l.linea.varianteId}`} className="flex justify-between"><span>{l.linea.cantidad} × {l.nombre} · {l.variante}{l.linea.regalo ? ' · regalo' : ''}</span></li>)}</ul>
        <Totales r={resumen} />
      </div>
      <p className="text-secondary">¿Quieres una tienda así para tu negocio?</p>
      <BotonCta />
      <p><Link href={base} className={`text-xs text-secondary ${ENLACE}`}>Volver a la tienda</Link></p>
    </div>
  )
}
