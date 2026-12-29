'use client'

import { useState } from 'react'
import brand from '@/tienda-muestra/data/brand.json'

/**
 * Toda imagen de la tienda de muestra lleva la etiqueta "Foto de muestra". Si el archivo todavía no existe (las fotos se generan aparte, ver prompts-fotos.md),
 * se muestra un recuadro neutro con la misma etiqueta: nunca una foto de otra cosa. Dentro de un `group`, la foto se acerca muy despacio al pasar el cursor.
 */
export function Foto({ src, alt, className = '', eager = false, chica = false, posicion }: { src: string; alt: string; className?: string; eager?: boolean; chica?: boolean; posicion?: string }) {
  // Guarda de qué foto falló: al cambiar de foto se vuelve a intentar sola.
  const [falloDe, setFalloDe] = useState<string | null>(null)
  const fallo = falloDe === src
  // Si la imagen ya falló antes de hidratar, el evento de error se perdió: se revisa al montarla.
  const revisar = (el: HTMLImageElement | null) => { if (el && el.complete && el.naturalWidth === 0) queueMicrotask(() => setFalloDe(src)) }
  const base = process.env.NEXT_PUBLIC_BASE_PATH ?? ''
  return (
    <div className={`relative overflow-hidden bg-[linear-gradient(165deg,#EFE9DF,#E6DDCF)] ${className}`}>
      {fallo ? (
        <div role="img" aria-label={`${alt}. Aún no hay foto.`} className="absolute inset-0 flex items-center justify-center">
          <span aria-hidden className="block h-9 w-9 rotate-45 border border-border-strong transition-transform duration-[900ms] ease-out group-hover:rotate-[60deg]" />
        </div>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img ref={revisar} src={`${base}${src}`} alt={`${alt} (${brand.etiquetaFoto.toLowerCase()})`} loading={eager ? 'eager' : 'lazy'} decoding="async" draggable={false} onError={() => setFalloDe(src)} style={posicion ? { objectPosition: posicion } : undefined} className="absolute inset-0 h-full w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.03]" />
      )}
      <span className={`pointer-events-none absolute bg-background/80 font-medium uppercase leading-none text-secondary ${chica ? 'bottom-1 left-1 px-1 py-0.5 text-[8px] tracking-[0.06em]' : 'bottom-2.5 left-3 px-2 py-1 text-[10px] tracking-[0.14em]'}`}>{brand.etiquetaFoto}</span>
    </div>
  )
}
