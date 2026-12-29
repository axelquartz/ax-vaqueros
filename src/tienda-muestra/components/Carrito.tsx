'use client'

import Link from 'next/link'
import { Foto } from '@/tienda-muestra/components/Foto'
import { useCarritoMuestra } from '@/tienda-muestra/CarritoContext'
import { EMPAQUE_REGALO, existenciasDe } from '@/tienda-muestra/lib/carrito'
import { CUPON_EJEMPLO } from '@/tienda-muestra/lib/cupon'
import { mx, piezaPorId, rutaFoto } from '@/tienda-muestra/lib/catalogo'
import { cpValido } from '@/tienda-muestra/lib/envio'
import type { ResumenCarrito } from '@/tienda-muestra/lib/carrito'

/** Totales del pedido (se usa en el carrito y en el pago). */
export function Totales({ r }: { r: ResumenCarrito }) {
  const fila = (t: string, v: string, fuerte = false) => <div className={`flex justify-between ${fuerte ? 'text-base font-semibold text-foreground' : 'text-secondary'}`}><dt>{t}</dt><dd>{v}</dd></div>
  return (
    <dl className="space-y-1.5 text-sm">
      {fila(`Piezas (${r.piezas})`, mx(r.subtotal))}
      {r.empaque > 0 && fila('Empaque de regalo', mx(r.empaque))}
      {r.descuento > 0 && fila(`Cupón ${CUPON_EJEMPLO.codigo}`, `−${mx(r.descuento)}`)}
      {fila('Envío (de ejemplo)', r.envio?.ok ? mx(r.envio.costo) : 'Escribe tu código postal')}
      <div className="border-t border-border pt-2">{fila('Total con todo incluido', mx(r.total), true)}</div>
    </dl>
  )
}

export function CarritoVista() {
  const c = useCarritoMuestra()
  const r = c.resumen
  if (r.lineas.length === 0) {
    return (
      <div className="py-10 text-center">
        <h1 className="font-display text-3xl font-semibold text-foreground">Tu carrito está vacío</h1>
        <p className="mt-2 text-secondary">Elige una pieza para ver cómo se arma un pedido.</p>
        <Link href="/tienda-muestra" className="mt-5 inline-flex rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-inverse">Ver las piezas</Link>
      </div>
    )
  }
  const cpMal = c.cp.trim() !== '' && !cpValido(c.cp.trim())
  return (
    <div className="grid gap-8 md:grid-cols-[1fr_20rem]">
      <section aria-labelledby="t-carrito">
        <h1 id="t-carrito" className="font-display text-3xl font-semibold text-foreground">Tu carrito</h1>
        <ul className="mt-4 divide-y divide-border">
          {r.lineas.map(l => {
            const p = piezaPorId(l.linea.piezaId)!, max = Math.min(10, existenciasDe(l.linea.piezaId, l.linea.varianteId))
            return (
              <li key={`${l.linea.piezaId}:${l.linea.varianteId}`} className="flex gap-3 py-4">
                <Foto src={rutaFoto(p, 'sola')} alt={p.fotos.sola} className="h-24 w-24 shrink-0 rounded-xl" />
                <div className="min-w-0 flex-1">
                  <div className="flex justify-between gap-2">
                    <div><p className="font-medium text-foreground">{l.nombre}</p><p className="text-sm text-secondary">{l.variante} · {mx(l.precioUnitario)} c/u</p></div>
                    <p className="font-medium text-foreground">{mx(l.subtotal)}</p>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
                    <div className="flex items-center rounded-full border border-border-strong bg-surface" role="group" aria-label={`Cantidad de ${l.nombre}`}>
                      <button type="button" aria-label="Menos" onClick={() => c.cambiarCantidad(l.linea.piezaId, l.linea.varianteId, l.linea.cantidad - 1)} className="h-9 w-9">−</button>
                      <span className="w-6 text-center text-sm">{l.linea.cantidad}</span>
                      <button type="button" aria-label="Más" disabled={l.linea.cantidad >= max} onClick={() => c.cambiarCantidad(l.linea.piezaId, l.linea.varianteId, l.linea.cantidad + 1)} className="h-9 w-9 disabled:opacity-40">+</button>
                    </div>
                    <button type="button" onClick={() => c.quitar(l.linea.piezaId, l.linea.varianteId)} className="text-sm text-secondary underline underline-offset-2">Quitar</button>
                  </div>
                  <label className="mt-2 flex items-center gap-2 text-sm text-foreground">
                    <input type="checkbox" checked={l.linea.regalo} onChange={() => c.alternarRegalo(l.linea.piezaId, l.linea.varianteId)} className="h-4 w-4 accent-[var(--brand)]" />
                    Empaque de regalo <span className="text-secondary">(+{mx(EMPAQUE_REGALO)} por pieza)</span>
                  </label>
                  {l.linea.cantidad >= max && <p className="mt-1 text-xs text-muted">Es todo lo que hay de ejemplo de esta variante.</p>}
                </div>
              </li>
            )
          })}
        </ul>
      </section>
      <aside aria-label="Resumen" className="space-y-5 self-start rounded-2xl border border-border bg-surface p-4">
        <div>
          <label htmlFor="cupon" className="text-sm font-medium text-foreground">¿Tienes un cupón?</label>
          <input id="cupon" value={c.cupon} onChange={e => c.setCupon(e.target.value)} autoComplete="off" placeholder={CUPON_EJEMPLO.codigo} className="mt-1 w-full rounded-xl border border-border-strong bg-background px-3 py-2 text-sm" />
          <p role="status" className={`mt-1 text-xs ${r.cupon.valido ? 'text-success' : 'text-secondary'}`}>{r.cupon.mensaje || `Cupón de ejemplo: ${CUPON_EJEMPLO.codigo}.`}</p>
        </div>
        <div>
          <label htmlFor="cp" className="text-sm font-medium text-foreground">Código postal para cotizar el envío</label>
          <input id="cp" inputMode="numeric" maxLength={5} value={c.cp} onChange={e => c.setCp(e.target.value.replace(/\D/g, ''))} autoComplete="off" placeholder="Ej. 44100" aria-invalid={cpMal} className="mt-1 w-full rounded-xl border border-border-strong bg-background px-3 py-2 text-sm" />
          <p role="status" className={`mt-1 text-xs ${cpMal ? 'text-error' : 'text-secondary'}`}>
            {r.envio?.ok ? `${r.envio.etiqueta}. Peso de tu pedido: ${r.envio.pesoG} g (con caja).` : cpMal ? 'Escribe 5 dígitos.' : r.envio && !r.envio.ok ? r.envio.motivo : 'Tarifas de ejemplo: fija en Guadalajara y por peso en el resto del país.'}
          </p>
        </div>
        <Totales r={r} />
        <Link href="/tienda-muestra/pago" aria-disabled={!r.envio?.ok} onClick={e => { if (!r.envio?.ok) e.preventDefault() }} className={`flex h-12 items-center justify-center rounded-full text-sm font-semibold ${r.envio?.ok ? 'bg-brand text-inverse' : 'bg-elevated text-muted'}`}>Continuar con el pago</Link>
        {!r.envio?.ok && <p className="-mt-3 text-xs text-muted">Escribe tu código postal para continuar.</p>}
        <Link href="/tienda-muestra" className="block text-center text-sm text-secondary underline underline-offset-2">Seguir viendo piezas</Link>
      </aside>
    </div>
  )
}
