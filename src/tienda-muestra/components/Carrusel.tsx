'use client'

import { useRef, type ReactNode } from 'react'

/** Fila de tarjetas que se desliza (con el dedo, la rueda o las flechas) y se detiene en cada una. */
export function Carrusel({ children, etiqueta }: { children: ReactNode; etiqueta: string }) {
  const fila = useRef<HTMLDivElement>(null)
  const mover = (d: 1 | -1) => fila.current?.scrollBy({ left: d * Math.round((fila.current?.clientWidth ?? 600) * 0.8), behavior: 'smooth' })
  const flecha = 'hidden h-12 w-12 items-center justify-center border border-foreground text-xl font-bold text-foreground transition-colors duration-500 hover:bg-foreground hover:text-inverse md:flex'
  return (
    <div>
      <div className="mb-6 hidden justify-end gap-2 md:flex">
        <button type="button" aria-label={`${etiqueta}: anteriores`} onClick={() => mover(-1)} className={flecha}>←</button>
        <button type="button" aria-label={`${etiqueta}: siguientes`} onClick={() => mover(1)} className={flecha}>→</button>
      </div>
      <div ref={fila} role="region" aria-label={etiqueta} tabIndex={0} className="-mx-5 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 sm:-mx-10 sm:px-10 lg:-mx-14 lg:px-14 [scrollbar-width:none]">{children}</div>
    </div>
  )
}
