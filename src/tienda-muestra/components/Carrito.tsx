'use client'

import Link from 'next/link'
import { Foto } from '@/tienda-muestra/components/Foto'
import { useCarritoMuestra } from '@/tienda-muestra/CarritoContext'
import { EMPAQUE_REGALO, existenciasDe } from '@/tienda-muestra/lib/carrito'
import { CUPON_EJEMPLO } from '@/tienda-muestra/lib/cupon'
import { mx, piezaPorId, rutaFoto } from '@/tienda-muestra/lib/catalogo'
import { palabrasDe, useTienda } from '@/tienda-muestra/TiendaContext'
import { cpValido } from '@/tienda-muestra/lib/envio'
import { BTN_PRIMARIO, CAMPO, ENLACE, ETIQUETA, TITULO } from '@/tienda-muestra/estilos'
import type { ResumenCarrito } from '@/tienda-muestra/lib/carrito'

/** Totales del pedido (se usa en el carrito y en el pago). */
export function Totales({ r }: { r: ResumenCarrito }) {
  const { marca } = useTienda()
  const fila = (t: string, v: string, fuerte = false) => <div className={`flex justify-between ${fuerte ? 'text-base text-foreground' : 'text-secondary'}`}><dt>{t}</dt><dd>{v}</dd></div>
  return (
    <dl className="space-y-2 text-sm">
      {fila(`${palabrasDe(marca.unidad).Otros} (${r.piezas})`, mx(r.subtotal))}
      {r.empaque > 0 && fila('Empaque de regalo', mx(r.empaque))}
      {r.descuento > 0 && fila(`Cupón ${CUPON_EJEMPLO.codigo}`, `−${mx(r.descuento)}`)}
      {fila('Envío (de ejemplo)', r.envio?.ok ? mx(r.envio.costo) : 'Escribe tu código postal')}
      <div className="border-t border-border pt-3">{fila('Total con todo incluido', mx(r.total), true)}</div>
    </dl>
  )
}

export function CarritoVista() {
  const c = useCarritoMuestra()
  const { catalogo, base, marca } = useTienda()
  const palabras = palabrasDe(marca.unidad)
  const r = c.resumen
  if (r.lineas.length === 0) {
    return (
      <div className="axj-rise py-16 text-center">
        <h1 className={`${TITULO} text-5xl`}>Tu carrito está vacío</h1>
        <p className="mt-4 text-sm text-secondary">Elige {palabras.un} {palabras.uno} para ver cómo se arma un pedido.</p>
        <Link href={base} className={`${BTN_PRIMARIO} mt-8`}>Ver {palabras.los} {palabras.otros}</Link>
      </div>
    )
  }
  const cpMal = c.cp.trim() !== '' && !cpValido(c.cp.trim())
  return (
    <div className="axj-rise grid gap-14 md:grid-cols-[1fr_24rem] md:gap-24">
      <section aria-labelledby="t-carrito">
        <h1 id="t-carrito" className={`${TITULO} text-5xl`}>Tu carrito</h1>
        <ul className="mt-8 divide-y divide-border border-t border-border">
          {r.lineas.map(l => {
            const p = piezaPorId(l.linea.piezaId, catalogo)!, max = Math.min(10, existenciasDe(l.linea.piezaId, l.linea.varianteId, catalogo))
            return (
              <li key={`${l.linea.piezaId}:${l.linea.varianteId}`} className="flex gap-5 py-6">
                <Foto src={rutaFoto(p, 'producto')} alt={p.fotos.producto} corta className="h-32 w-24 shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="flex justify-between gap-2">
                    <div><p className="text-[13px] font-bold uppercase tracking-[0.12em] text-foreground">{l.nombre}</p><p className="text-sm text-secondary">{l.variante} · {mx(l.precioUnitario)} c/u</p></div>
                    <p className="font-medium text-foreground">{mx(l.subtotal)}</p>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
                    <div className="flex items-center border border-border-strong" role="group" aria-label={`Cantidad de ${l.nombre}`}>
                      <button type="button" aria-label="Menos" onClick={() => c.cambiarCantidad(l.linea.piezaId, l.linea.varianteId, l.linea.cantidad - 1)} className="h-11 w-11 transition-colors hover:bg-foreground hover:text-inverse">−</button>
                      <span className="w-6 text-center text-sm">{l.linea.cantidad}</span>
                      <button type="button" aria-label="Más" disabled={l.linea.cantidad >= max} onClick={() => c.cambiarCantidad(l.linea.piezaId, l.linea.varianteId, l.linea.cantidad + 1)} className="h-11 w-11 transition-colors hover:bg-foreground hover:text-inverse disabled:opacity-40">+</button>
                    </div>
                    <button type="button" onClick={() => c.quitar(l.linea.piezaId, l.linea.varianteId)} className={`inline-flex min-h-[44px] items-center px-1 text-sm text-secondary ${ENLACE}`}>Quitar</button>
                  </div>
                  <label className="mt-1 flex min-h-[44px] items-center gap-3 text-sm text-foreground">
                    <input type="checkbox" checked={l.linea.regalo} onChange={() => c.alternarRegalo(l.linea.piezaId, l.linea.varianteId)} className="h-5 w-5 accent-[var(--text)]" />
                    Empaque de regalo <span className="text-secondary">(+{mx(EMPAQUE_REGALO)} por {palabras.uno})</span>
                  </label>
                  {l.linea.cantidad >= max && <p className="mt-1 text-xs text-secondary">Es todo lo que hay de ejemplo de esta variante.</p>}
                </div>
              </li>
            )
          })}
        </ul>
      </section>
      <aside aria-label="Resumen" className="space-y-8 self-start border-t border-foreground pt-6 md:sticky md:top-20">
        <div>
          <label htmlFor="cupon" className={ETIQUETA}>¿Tienes un cupón?</label>
          <input id="cupon" value={c.cupon} onChange={e => c.setCupon(e.target.value)} autoComplete="off" placeholder={CUPON_EJEMPLO.codigo} className={CAMPO} />
          <p role="status" className={`mt-2 text-xs ${r.cupon.valido ? 'text-success' : 'text-secondary'}`}>{r.cupon.mensaje || `Cupón de ejemplo: ${CUPON_EJEMPLO.codigo}.`}</p>
        </div>
        <div>
          <label htmlFor="cp" className={ETIQUETA}>Código postal para el envío</label>
          <input id="cp" inputMode="numeric" maxLength={5} value={c.cp} onChange={e => c.setCp(e.target.value.replace(/\D/g, ''))} autoComplete="off" placeholder="Ej. 44100" aria-invalid={cpMal} className={CAMPO} />
          <p role="status" className={`mt-2 text-xs ${cpMal ? 'text-error' : 'text-secondary'}`}>
            {r.envio?.ok ? `${r.envio.etiqueta}. Peso de tu pedido: ${r.envio.pesoG} g (con caja).` : cpMal ? 'Escribe 5 dígitos.' : r.envio && !r.envio.ok ? r.envio.motivo : 'Tarifas de ejemplo: fija en Guadalajara y por peso en el resto del país.'}
          </p>
        </div>
        <Totales r={r} />
        <Link href={`${base}/pago`} aria-disabled={!r.envio?.ok} onClick={e => { if (!r.envio?.ok) e.preventDefault() }} className={`${BTN_PRIMARIO} w-full ${r.envio?.ok ? '' : '!bg-elevated !text-muted'}`}>Continuar con el pago</Link>
        {!r.envio?.ok && <p className="-mt-3 text-xs text-secondary">Escribe tu código postal para continuar.</p>}
        <p className="text-center text-xs leading-relaxed text-secondary">Compras como invitado: no necesitas crear una cuenta ni registrarte.</p>
        <Link href={base} className={`flex min-h-[44px] items-center justify-center text-sm text-secondary ${ENLACE}`}>Seguir viendo {palabras.otros}</Link>
      </aside>
    </div>
  )
}
