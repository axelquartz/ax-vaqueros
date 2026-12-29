'use client'

import { useState } from 'react'
import brand from '@/tienda-muestra/data/brand.json'

/**
 * Toda imagen de la tienda de muestra lleva la etiqueta "Foto de muestra". Si el archivo todavía no existe (las fotos se generan aparte, ver prompts-fotos.md),
 * se muestra un recuadro neutro con la misma etiqueta: nunca una foto de otra cosa.
 */
export function Foto({ src, alt, className = '', eager = false }: { src: string; alt: string; className?: string; eager?: boolean }) {
  // Guarda de qué foto falló: al cambiar de foto se vuelve a intentar sola.
  const [falloDe, setFalloDe] = useState<string | null>(null)
  const fallo = falloDe === src
  // Si la imagen ya falló antes de hidratar, el evento de error se perdió: se revisa al montarla.
  const revisar = (el: HTMLImageElement | null) => { if (el && el.complete && el.naturalWidth === 0) queueMicrotask(() => setFalloDe(src)) }
  const base = process.env.NEXT_PUBLIC_BASE_PATH ?? ''
  return (
    <div className={`relative overflow-hidden bg-elevated ${className}`}>
      {fallo ? (
        <div role="img" aria-label={`${alt}. Aún no hay foto.`} className="absolute inset-0 flex items-center justify-center">
          <span aria-hidden className="block h-10 w-10 rotate-45 rounded-sm border border-border-strong" />
        </div>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img ref={revisar} src={`${base}${src}`} alt={`${alt} (${brand.etiquetaFoto.toLowerCase()})`} loading={eager ? 'eager' : 'lazy'} decoding="async" onError={() => setFalloDe(src)} className="absolute inset-0 h-full w-full object-cover" />
      )}
      <span className="pointer-events-none absolute bottom-1.5 left-1.5 rounded-full bg-background/85 px-2 py-0.5 text-[10px] font-medium leading-none text-secondary">{brand.etiquetaFoto}</span>
    </div>
  )
}
