'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Foto } from '@/tienda-muestra/components/Foto'
import { useCarritoMuestra } from '@/tienda-muestra/CarritoContext'
import { VISTAS, catalogo, leyendaExistencias, mx, rutaFoto } from '@/tienda-muestra/lib/catalogo'
import { MAX_POR_LINEA } from '@/tienda-muestra/lib/carrito'
import { BTN_PRIMARIO, ENLACE, ETIQUETA, TITULO } from '@/tienda-muestra/estilos'
import type { Pieza, VistaFoto } from '@/tienda-muestra/tipos'

const ETIQUETA_VISTA: Record<VistaFoto, string> = { producto: 'La pieza', detalle: 'Detalle', puesta: 'Puesta' }
const TITULO_VARIANTE = { color: 'Color', material: 'Material', largo: 'Largo' } as const

export function FichaPieza({ pieza }: { pieza: Pieza }) {
  const { agregar, lineas } = useCarritoMuestra()
  const primera = pieza.variantes.find(v => v.existencias > 0) ?? pieza.variantes[0]
  const [vista, setVista] = useState<VistaFoto>('producto')
  const [varId, setVarId] = useState(primera.id)
  const [cantidad, setCantidad] = useState(1)
  const [agregada, setAgregada] = useState(false)
  const v = pieza.variantes.find(x => x.id === varId) ?? primera
  const enCarrito = lineas.find(l => l.piezaId === pieza.id && l.varianteId === v.id)?.cantidad ?? 0
  const disponibles = Math.max(0, Math.min(MAX_POR_LINEA, v.existencias) - enCarrito)
  const coleccion = catalogo.colecciones.find(c => c.id === pieza.coleccion)!

  const elegir = (id: string) => { setVarId(id); setCantidad(1); setAgregada(false) }
  const añadir = () => { if (disponibles < 1) return; agregar(pieza.id, v.id, Math.min(cantidad, disponibles)); setAgregada(true); setCantidad(1) }

  return (
    <article className="pb-32">
      <nav aria-label="Ruta" className={ETIQUETA}><Link href="/tienda-muestra" className={ENLACE}>Inicio</Link> / <Link href={`/tienda-muestra/coleccion/${coleccion.id}`} className={ENLACE}>{coleccion.nombre}</Link></nav>
      <div className="mt-8 grid gap-12 md:grid-cols-[1.2fr_1fr] md:gap-24">
        <div className="axj-rise">
          <Foto key={vista} src={rutaFoto(pieza, vista)} alt={pieza.fotos[vista]} eager className="axj-fade aspect-[3/4]" />
          <div role="group" aria-label="Fotos de la pieza" className="mt-3 flex gap-3">
            {VISTAS.map(x => (
              <button key={x} type="button" onClick={() => setVista(x)} aria-pressed={vista === x} aria-label={ETIQUETA_VISTA[x]} className={`w-16 border-b-2 pb-1 transition-opacity duration-500 ${vista === x ? 'border-foreground' : 'border-transparent opacity-60 hover:opacity-100'}`}>
                <Foto src={rutaFoto(pieza, x)} alt={pieza.fotos[x]} chica className="aspect-[3/4]" />
              </button>
            ))}
          </div>
        </div>
        <div className="axj-rise space-y-9 md:pt-10" style={{ animationDelay: '120ms' }}>
          <div>
            <h1 className={`${TITULO} text-5xl xl:text-7xl`}>{pieza.nombre}</h1>
            <p className="mt-4 text-3xl font-bold text-foreground">{mx(v.precio)}</p>
            <p className="mt-1 text-[11px] text-muted">Precio con todo incluido (IVA incluido). El envío se calcula en tu carrito.</p>
          </div>
          <fieldset>
            <legend className={ETIQUETA}>{TITULO_VARIANTE[pieza.tipoVariante]} · <span className="text-foreground">{v.etiqueta}</span></legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {pieza.variantes.map(x => {
                const sin = x.existencias <= 0, sel = x.id === v.id, ley = leyendaExistencias(x.existencias)
                return (
                  <button key={x.id} type="button" disabled={sin} aria-pressed={sel} onClick={() => elegir(x.id)}
                    className={`border px-4 py-2.5 text-left text-sm transition-colors duration-500 ${sel ? 'border-foreground' : 'border-border-strong hover:border-foreground'} ${sin ? 'cursor-not-allowed text-muted line-through opacity-50' : 'text-foreground'}`}>
                    <span className="block">{x.etiqueta}</span>
                    <span className="block text-xs text-secondary">{mx(x.precio)}{ley ? ` · ${ley}` : ''}</span>
                  </button>
                )
              })}
            </div>
            <p role="status" className="mt-3 text-xs text-secondary">{leyendaExistencias(v.existencias) === null ? 'Hay existencias de ejemplo.' : `${leyendaExistencias(v.existencias)} (existencias de ejemplo).`}</p>
          </fieldset>
          <p className="max-w-md leading-relaxed text-secondary">{pieza.descripcion}</p>
          <dl className="grid grid-cols-[7.5rem_1fr] gap-y-3 border-t border-border pt-6 text-sm">
            <dt className={ETIQUETA}>Materiales</dt><dd className="text-foreground">{pieza.materiales.join(', ')}</dd>
            <dt className={ETIQUETA}>Medidas</dt><dd className="text-foreground">{pieza.medidas}</dd>
            <dt className={ETIQUETA}>Peso</dt><dd className="text-foreground">{pieza.pesoG} g</dd>
          </dl>
        </div>
      </div>
      {/* Barra de compra pegada abajo */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 px-5 py-3 backdrop-blur">
        <div className="mx-auto flex max-w-[1680px] items-center gap-4 sm:px-5 lg:px-9">
          <div className="flex items-center border border-border-strong" role="group" aria-label="Cantidad">
            <button type="button" aria-label="Menos" onClick={() => setCantidad(c => Math.max(1, c - 1))} disabled={cantidad <= 1} className="h-12 w-10 text-lg disabled:opacity-30">−</button>
            <span className="w-6 text-center text-sm" aria-live="polite">{cantidad}</span>
            <button type="button" aria-label="Más" onClick={() => setCantidad(c => Math.min(disponibles, c + 1))} disabled={cantidad >= disponibles} className="h-12 w-10 text-lg disabled:opacity-30">+</button>
          </div>
          <button type="button" onClick={añadir} disabled={disponibles < 1} className={`${BTN_PRIMARIO} flex-1`}>
            {v.existencias <= 0 ? 'Agotada' : disponibles < 1 ? 'Ya tienes todas las existencias' : `Agregar al carrito · ${mx(v.precio * cantidad)}`}
          </button>
        </div>
        {agregada && <p role="status" className="mx-auto mt-2 max-w-[1680px] text-center text-xs text-secondary">Agregada. <Link href="/tienda-muestra/carrito" className={`text-foreground ${ENLACE}`}>Ver tu carrito</Link></p>}
      </div>
    </article>
  )
}
