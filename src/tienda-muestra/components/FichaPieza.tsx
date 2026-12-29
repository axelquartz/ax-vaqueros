'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Foto } from '@/tienda-muestra/components/Foto'
import { useCarritoMuestra } from '@/tienda-muestra/CarritoContext'
import { VISTAS, catalogo, leyendaExistencias, mx, rutaFoto } from '@/tienda-muestra/lib/catalogo'
import { MAX_POR_LINEA } from '@/tienda-muestra/lib/carrito'
import type { Pieza, VistaFoto } from '@/tienda-muestra/tipos'

const ETIQUETA_VISTA: Record<VistaFoto, string> = { sola: 'La pieza', puesta: 'Puesta', empaque: 'En su empaque' }
const TITULO_VARIANTE = { color: 'Color', material: 'Material', largo: 'Largo' } as const

export function FichaPieza({ pieza }: { pieza: Pieza }) {
  const { agregar, lineas } = useCarritoMuestra()
  const primera = pieza.variantes.find(v => v.existencias > 0) ?? pieza.variantes[0]
  const [vista, setVista] = useState<VistaFoto>('sola')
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
    <article className="pb-28">
      <nav aria-label="Ruta" className="text-sm text-secondary"><Link href="/tienda-muestra" className="underline underline-offset-2">Inicio</Link> / <Link href={`/tienda-muestra/coleccion/${coleccion.id}`} className="underline underline-offset-2">{coleccion.nombre}</Link></nav>
      <div className="mt-3 grid gap-6 md:grid-cols-2">
        <div>
          <Foto src={rutaFoto(pieza, vista)} alt={pieza.fotos[vista]} eager className="aspect-square rounded-2xl" />
          <div role="group" aria-label="Fotos de la pieza" className="mt-2 grid grid-cols-3 gap-2">
            {VISTAS.map(x => (
              <button key={x} type="button" onClick={() => setVista(x)} aria-pressed={vista === x} aria-label={ETIQUETA_VISTA[x]} className={`rounded-xl border-2 p-0.5 ${vista === x ? 'border-brand' : 'border-transparent'}`}>
                <Foto src={rutaFoto(pieza, x)} alt={pieza.fotos[x]} className="aspect-square rounded-lg" />
              </button>
            ))}
          </div>
        </div>
        <div className="space-y-5">
          <div>
            <h1 className="font-display text-3xl font-semibold leading-tight text-foreground">{pieza.nombre}</h1>
            <p className="mt-1 text-2xl font-medium text-foreground">{mx(v.precio)}</p>
            <p className="text-xs text-muted">Precio con todo incluido (IVA incluido). El envío se calcula en tu carrito.</p>
          </div>
          <fieldset>
            <legend className="text-sm font-medium text-foreground">{TITULO_VARIANTE[pieza.tipoVariante]}: <span className="font-normal text-secondary">{v.etiqueta}</span></legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {pieza.variantes.map(x => {
                const sin = x.existencias <= 0, sel = x.id === v.id, ley = leyendaExistencias(x.existencias)
                return (
                  <button key={x.id} type="button" disabled={sin} aria-pressed={sel} onClick={() => elegir(x.id)}
                    className={`rounded-xl border px-3 py-2 text-left text-sm ${sel ? 'border-brand bg-surface ring-2 ring-brand/30' : 'border-border-strong bg-surface'} ${sin ? 'cursor-not-allowed text-muted line-through opacity-60' : 'text-foreground'}`}>
                    <span className="block font-medium">{x.etiqueta}</span>
                    <span className="block text-xs text-secondary">{mx(x.precio)}{ley ? ` · ${ley}` : ''}</span>
                  </button>
                )
              })}
            </div>
            <p role="status" className="mt-2 text-sm text-secondary">{leyendaExistencias(v.existencias) === null ? 'Hay existencias de ejemplo.' : `${leyendaExistencias(v.existencias)} (existencias de ejemplo).`}</p>
          </fieldset>
          <p className="text-secondary">{pieza.descripcion}</p>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 rounded-2xl border border-border bg-surface p-4 text-sm">
            <dt className="text-muted">Materiales</dt><dd className="text-foreground">{pieza.materiales.join(', ')}</dd>
            <dt className="text-muted">Medidas</dt><dd className="text-foreground">{pieza.medidas}</dd>
            <dt className="text-muted">Peso</dt><dd className="text-foreground">{pieza.pesoG} g</dd>
          </dl>
        </div>
      </div>
      {/* Barra de compra pegada abajo en celular */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 px-4 py-3 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center gap-3">
          <div className="flex items-center rounded-full border border-border-strong bg-surface" role="group" aria-label="Cantidad">
            <button type="button" aria-label="Menos" onClick={() => setCantidad(c => Math.max(1, c - 1))} disabled={cantidad <= 1} className="h-10 w-10 text-lg disabled:opacity-40">−</button>
            <span className="w-6 text-center text-sm font-medium" aria-live="polite">{cantidad}</span>
            <button type="button" aria-label="Más" onClick={() => setCantidad(c => Math.min(disponibles, c + 1))} disabled={cantidad >= disponibles} className="h-10 w-10 text-lg disabled:opacity-40">+</button>
          </div>
          <button type="button" onClick={añadir} disabled={disponibles < 1} className="h-11 flex-1 rounded-full bg-brand text-sm font-semibold text-inverse disabled:opacity-50">
            {v.existencias <= 0 ? 'Agotada' : disponibles < 1 ? 'Ya tienes todas las existencias' : `Agregar al carrito · ${mx(v.precio * cantidad)}`}
          </button>
        </div>
        {agregada && <p role="status" className="mx-auto mt-2 max-w-5xl text-center text-sm text-secondary">Agregada. <Link href="/tienda-muestra/carrito" className="font-medium text-brand-ink underline underline-offset-2">Ver tu carrito</Link></p>}
      </div>
    </article>
  )
}
