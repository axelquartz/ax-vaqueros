'use client'

import { useCallback, useRef, useState } from 'react'
import { Foto } from '@/tienda-muestra/components/Foto'
import { VISTAS, rutaFoto } from '@/tienda-muestra/lib/catalogo'
import type { Pieza } from '@/tienda-muestra/tipos'

const NOMBRE_VISTA = { producto: 'La pieza', detalle: 'Detalle', puesta: 'Puesta' } as const
const UMBRAL_DEDO = 50

/**
 * Galería de las 3 fotos de una pieza. Se cambia de foto con: las flechas visibles sobre la imagen, las miniaturas de abajo, el teclado (← → Inicio Fin, con la galería enfocada)
 * o deslizando el dedo (o arrastrando) en horizontal. Un indicador "1 / 3" dice dónde vas. Todos los botones miden al menos 44 px.
 */
export function Galeria({ pieza }: { pieza: Pieza }) {
  const [i, setI] = useState(0)
  const vistas = pieza.vistas ?? VISTAS
  const n = vistas.length
  const ir = useCallback((k: number) => setI(((k % n) + n) % n), [n])
  const inicio = useRef<{ x: number; y: number } | null>(null)

  const alBajar = (e: React.PointerEvent) => { inicio.current = { x: e.clientX, y: e.clientY } }
  const alSoltar = (e: React.PointerEvent) => {
    const s = inicio.current; inicio.current = null
    if (!s) return
    const dx = e.clientX - s.x, dy = e.clientY - s.y
    if (Math.abs(dx) > UMBRAL_DEDO && Math.abs(dx) > Math.abs(dy) * 1.5) ir(i + (dx < 0 ? 1 : -1)) // izquierda = siguiente
  }
  const alTeclear = (e: React.KeyboardEvent) => {
    const mapa: Record<string, number> = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: n - 1 }
    if (e.key in mapa) { e.preventDefault(); ir(mapa[e.key]) }
  }
  const flecha = 'absolute top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center border border-foreground/25 bg-background/90 text-xl font-bold text-foreground shadow-sm transition-colors duration-300 hover:bg-foreground hover:text-inverse'

  // Una sola foto (o ninguna, que es un recuadro de color): sin flechas, miniaturas ni contador.
  if (n === 1) return <div className="relative aspect-[3/4] overflow-hidden bg-elevated"><Foto src={rutaFoto(pieza, vistas[0])} alt={pieza.fotos[vistas[0]]} eager className="h-full w-full" /></div>
  return (
    <div className="flex flex-col md:flex-row-reverse md:items-start md:gap-4">
      <div role="group" aria-roledescription="carrusel" aria-label={`Fotos de ${pieza.nombre}`} tabIndex={0} onKeyDown={alTeclear}
        onPointerDown={alBajar} onPointerUp={alSoltar} onPointerCancel={() => { inicio.current = null }}
        className="relative aspect-[3/4] min-w-0 touch-pan-y select-none overflow-hidden bg-elevated md:flex-1">
        {vistas.map((v, k) => (
          <div key={v} aria-hidden={k !== i} className={`absolute inset-0 transition-opacity duration-500 ${k === i ? 'opacity-100' : 'pointer-events-none opacity-0'}`}>
            <Foto src={rutaFoto(pieza, v)} alt={pieza.fotos[v]} eager={k === 0} className="h-full w-full" />
          </div>
        ))}
        <button type="button" aria-label="Foto anterior" onClick={() => ir(i - 1)} className={`${flecha} left-3`}>←</button>
        <button type="button" aria-label="Foto siguiente" onClick={() => ir(i + 1)} className={`${flecha} right-3`}>→</button>
        <p aria-live="polite" className="pointer-events-none absolute right-3 top-3 z-10 bg-background/90 px-2.5 py-1 text-xs font-bold tabular-nums text-foreground">
          <span className="sr-only">Foto </span>{i + 1} / {n}
        </p>
      </div>
      <div role="group" aria-label="Elegir foto" className="mt-3 flex gap-3 md:mt-0 md:w-24 md:shrink-0 md:flex-col">
        {vistas.map((v, k) => (
          <button key={v} type="button" onClick={() => ir(k)} aria-current={k === i ? 'true' : undefined} aria-label={`${NOMBRE_VISTA[v]}, foto ${k + 1} de ${n}`}
            className={`w-20 shrink-0 ring-offset-2 ring-offset-background transition-[opacity,box-shadow] duration-300 sm:w-24 md:w-full ${k === i ? 'opacity-100 ring-2 ring-foreground' : 'opacity-75 ring-1 ring-border-strong hover:opacity-100 hover:ring-foreground'}`}>
            <Foto src={rutaFoto(pieza, v)} alt={pieza.fotos[v]} chica className="aspect-[3/4]" />
            <span className="mt-1.5 block text-center text-xs font-semibold text-secondary">{NOMBRE_VISTA[v]}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
