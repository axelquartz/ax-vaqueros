'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { Beneficios } from '@/tienda-muestra/components/Beneficios'
import { BotonFavorito } from '@/tienda-muestra/components/BotonFavorito'
import { Galeria } from '@/tienda-muestra/components/Galeria'
import { Sugeridos } from '@/tienda-muestra/components/Sugeridos'
import { useCarritoMuestra } from '@/tienda-muestra/CarritoContext'
import { leyendaExistencias, mx } from '@/tienda-muestra/lib/catalogo'
import { useTienda } from '@/tienda-muestra/TiendaContext'
import { MAX_POR_LINEA } from '@/tienda-muestra/lib/carrito'
import { BTN_PRIMARIO, ENLACE, ETIQUETA, TITULO_FICHA } from '@/tienda-muestra/estilos'
import type { Pieza } from '@/tienda-muestra/tipos'

const TITULO_VARIANTE = { color: 'Color', material: 'Material', largo: 'Largo' } as const

/** Sección plegable de la ficha (descripción, materiales, cuidados…): un <details> nativo, con teclado y lector de pantalla incluidos. */
function Acordeon({ titulo, abierto = false, children }: { titulo: string; abierto?: boolean; children: React.ReactNode }) {
  return (
    <details open={abierto} className="group border-b border-border">
      <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between text-xs font-bold uppercase tracking-[0.18em] text-foreground [&::-webkit-details-marker]:hidden">
        {titulo}<span aria-hidden className="text-xl font-normal transition-transform duration-300 group-open:rotate-45">+</span>
      </summary>
      <div className="space-y-4 pb-6 text-[15px] leading-relaxed text-secondary">{children}</div>
    </details>
  )
}

export function FichaPieza({ pieza }: { pieza: Pieza }) {
  const { agregar, lineas } = useCarritoMuestra()
  const { catalogo, base, prospecto, marca } = useTienda()
  const primera = pieza.variantes.find(v => v.existencias > 0) ?? pieza.variantes[0]
  const [varId, setVarId] = useState(primera.id)
  const [cantidad, setCantidad] = useState(1)
  const [barra, setBarra] = useState(false)
  const principal = useRef<HTMLDivElement>(null)
  const v = pieza.variantes.find(x => x.id === varId) ?? primera
  const enCarrito = lineas.find(l => l.piezaId === pieza.id && l.varianteId === v.id)?.cantidad ?? 0
  const disponibles = Math.max(0, Math.min(MAX_POR_LINEA, v.existencias) - enCarrito)
  const variasVariantes = pieza.variantes.length > 1
  const coleccion = catalogo.colecciones.find(c => c.id === pieza.coleccion)!

  // La barra de abajo solo aparece cuando ya pasaste el botón principal (hacia abajo): así nunca tapa la foto ni compite con el botón que tienes a la vista.
  useEffect(() => {
    const el = principal.current
    if (!el || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(([e]) => setBarra(!e.isIntersecting && e.boundingClientRect.top < 0))
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const elegir = (id: string) => { setVarId(id); setCantidad(1) }
  const añadir = () => { if (disponibles < 1) return; agregar(pieza.id, v.id, Math.min(cantidad, disponibles)); setCantidad(1) }
  const textoBoton = v.existencias <= 0 ? 'Agotada' : disponibles < 1 ? 'Ya tienes todas las existencias' : `Agregar al carrito · ${mx(v.precio * cantidad)}`
  const paso = 'flex h-12 w-12 items-center justify-center text-xl transition-colors duration-300 hover:bg-foreground hover:text-inverse disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-foreground'

  return (
    <article className="pb-16">
      <nav aria-label="Ruta" className={`${ETIQUETA} flex flex-wrap items-center gap-x-2`}>
        <Link href={base} className={`${ENLACE} inline-flex min-h-[44px] items-center`}>Inicio</Link> /
        <Link href={`${base}/coleccion/${coleccion.id}`} className={`${ENLACE} inline-flex min-h-[44px] items-center`}>{coleccion.nombre}</Link>
      </nav>

      <div className="mt-2 grid gap-10 md:grid-cols-[1.1fr_1fr] md:gap-16 lg:gap-24">
        <div className="axj-rise"><Galeria pieza={pieza} /></div>

        <div className="axj-rise space-y-8 md:sticky md:top-20 md:self-start" style={{ animationDelay: '120ms' }}>
          <div>
            <h1 className={TITULO_FICHA}>{pieza.nombre}</h1>
            <p className="mt-3 text-2xl font-semibold text-foreground">{mx(v.precio)}</p>
            <p className="mt-1 text-xs text-secondary">Precio con todo incluido (IVA incluido). El envío se calcula en tu carrito.</p>
            {pieza.ejemplo && <p role="note" className="mt-3 inline-block border border-foreground/30 px-3 py-1.5 text-xs font-semibold text-secondary">Producto de ejemplo: el nombre y el precio son ficticios.</p>}
          </div>

          {variasVariantes && <fieldset>
            <legend className={ETIQUETA}>{TITULO_VARIANTE[pieza.tipoVariante]} · <span className="text-foreground">{v.etiqueta}</span></legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {pieza.variantes.map(x => {
                const sin = x.existencias <= 0, sel = x.id === v.id, ley = leyendaExistencias(x.existencias)
                return (
                  <button key={x.id} type="button" disabled={sin} aria-pressed={sel} onClick={() => elegir(x.id)}
                    className={`min-h-[44px] border px-4 py-2.5 text-left text-sm transition-colors duration-300 ${sel ? 'border-2 border-foreground' : 'border-border-strong hover:border-foreground'} ${sin ? 'cursor-not-allowed text-muted line-through opacity-60' : 'text-foreground'}`}>
                    <span className="block font-medium">{x.etiqueta}</span>
                    <span className="block text-xs text-secondary">{mx(x.precio)}{ley ? ` · ${ley}` : ''}</span>
                  </button>
                )
              })}
            </div>
            <p role="status" className="mt-3 text-xs text-secondary">{leyendaExistencias(v.existencias) === null ? 'Hay existencias de ejemplo.' : `${leyendaExistencias(v.existencias)} (existencias de ejemplo).`}</p>
          </fieldset>}

          {/* Botón principal: la barra de abajo solo aparece cuando lo dejas atrás */}
          <div ref={principal} className="flex items-stretch gap-3">
            <div className="flex items-center border border-foreground" role="group" aria-label="Cantidad">
              <button type="button" aria-label="Menos" onClick={() => setCantidad(c => Math.max(1, c - 1))} disabled={cantidad <= 1} className={paso}>−</button>
              <span className="w-8 text-center text-sm font-semibold tabular-nums" aria-live="polite">{cantidad}</span>
              <button type="button" aria-label="Más" onClick={() => setCantidad(c => Math.min(disponibles, c + 1))} disabled={cantidad >= disponibles} className={paso}>+</button>
            </div>
            <button type="button" onClick={añadir} disabled={disponibles < 1} className={`${BTN_PRIMARIO} flex-1`}>{textoBoton}</button>
          </div>
          <BotonFavorito piezaId={pieza.id} nombre={pieza.nombre} variante="ficha" className="w-full justify-center" />

          {pieza.detalle ? (
            <div className="border-t border-border">
              <Acordeon titulo="Descripción" abierto>{pieza.detalle.map((p, i) => <p key={i}>{p}</p>)}</Acordeon>
              {!prospecto && (
                <Acordeon titulo="Materiales y medidas">
                  <dl className="grid grid-cols-[6.5rem_1fr] gap-y-3 text-sm">
                    <dt className={ETIQUETA}>Materiales</dt><dd className="text-foreground">{pieza.materiales.join(', ')}</dd>
                    <dt className={ETIQUETA}>Medidas</dt><dd className="text-foreground">{pieza.medidas}</dd>
                    <dt className={ETIQUETA}>Peso</dt><dd className="text-foreground">{pieza.pesoG} g</dd>
                  </dl>
                </Acordeon>
              )}
              {pieza.cuidado && <Acordeon titulo="Cuidados"><p>{pieza.cuidado}</p></Acordeon>}
              {marca.beneficios?.length ? <Acordeon titulo="Envíos y devoluciones">{marca.beneficios.filter(b => b.icono === 'envio' || b.icono === 'cambio').map(b => <p key={b.titulo}><span className="font-semibold text-foreground">{b.titulo}.</span> {b.texto}</p>)}</Acordeon> : null}
            </div>
          ) : (
            <>
              <p className="max-w-md text-base leading-relaxed text-secondary">{pieza.descripcion}</p>
              {!prospecto && <dl className="grid grid-cols-[7.5rem_1fr] gap-y-3 border-t border-border pt-6 text-sm">
                <dt className={ETIQUETA}>Materiales</dt><dd className="text-foreground">{pieza.materiales.join(', ')}</dd>
                <dt className={ETIQUETA}>Medidas</dt><dd className="text-foreground">{pieza.medidas}</dd>
                <dt className={ETIQUETA}>Peso</dt><dd className="text-foreground">{pieza.pesoG} g</dd>
              </dl>}
            </>
          )}
        </div>
      </div>

      <Beneficios className="mt-20 border-y border-border py-14 sm:mt-28" />
      <Sugeridos pieza={pieza} />

      {barra && (
        <div role="region" aria-label="Agregar al carrito" className="axj-pop fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 px-5 py-3 backdrop-blur">
          <div className="mx-auto flex max-w-[1680px] items-center gap-4 sm:px-5 lg:px-9">
            <p className="hidden min-w-0 flex-1 truncate text-sm font-semibold uppercase tracking-[0.08em] text-foreground sm:block">{pieza.nombre} · {v.etiqueta}</p>
            <button type="button" onClick={añadir} disabled={disponibles < 1} className={`${BTN_PRIMARIO} flex-1 sm:flex-none`}>{textoBoton}</button>
          </div>
        </div>
      )}
    </article>
  )
}
