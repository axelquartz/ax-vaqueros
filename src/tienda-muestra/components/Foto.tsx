'use client'

import { useState } from 'react'
import { useTienda } from '@/tienda-muestra/TiendaContext'

/**
 * Toda imagen de la tienda de muestra lleva la etiqueta "Foto de muestra". Si el archivo todavía no existe (las fotos se generan aparte, ver prompts-fotos.md),
 * se muestra un recuadro neutro con la misma etiqueta: nunca una foto de otra cosa. Dentro de un `group`, la foto se acerca muy despacio al pasar el cursor.
 */
export function Foto({ src, alt, className = '', eager = false, chica = false, posicion, etiquetaDerecha = false, etiquetaArribaMovil = false, srcMovil }: { src: string; alt: string; className?: string; eager?: boolean; chica?: boolean; posicion?: string; etiquetaDerecha?: boolean; /** En celular, la etiqueta de muestra va arriba (la portada pone texto abajo). */ etiquetaArribaMovil?: boolean; /** Versión (normalmente vertical) para pantallas de celular. */ srcMovil?: string }) {
  const { marca } = useTienda()
  // Guarda de qué foto falló: al cambiar de foto se vuelve a intentar sola.
  const [falloDe, setFalloDe] = useState<string | null>(null)
  const fallo = falloDe === src
  // Si la imagen ya falló antes de hidratar, el evento de error se perdió: se revisa al montarla.
  const revisar = (el: HTMLImageElement | null) => { if (el && el.complete && el.naturalWidth === 0) queueMicrotask(() => setFalloDe(src)) }
  const base = process.env.NEXT_PUBLIC_BASE_PATH ?? ''
  // Tienda de un prospecto: sin foto (src vacío) = recuadro de color con el nombre; con foto propia (https) no se pone la etiqueta de muestra ni se antepone la ruta base.
  const sinFoto = !src, propia = /^https:\/\//.test(src)
  const etiqueta = propia || sinFoto ? null : marca.etiquetaFoto
  return (
    <div className={`relative overflow-hidden bg-[linear-gradient(165deg,#EFE9DF,#E6DDCF)] ${className}`}>
      {sinFoto ? (
        <div role="img" aria-label={alt} className="absolute inset-0 flex items-center justify-center p-3 text-center" style={{ background: 'color-mix(in srgb, var(--marca, var(--brand)) 26%, var(--bg-surface))' }}>
          <span aria-hidden className={`font-display font-semibold uppercase leading-tight tracking-[0.08em] text-foreground/75 ${chica ? 'text-[9px]' : 'text-sm sm:text-base'}`}>{alt}</span>
        </div>
      ) : fallo ? (
        <div role="img" aria-label={`${alt}. Aún no hay foto.`} className="absolute inset-0 flex items-center justify-center">
          <span aria-hidden className="block h-9 w-9 rotate-45 border border-border-strong transition-transform duration-[900ms] ease-out group-hover:rotate-[60deg]" />
        </div>
      ) : (
        srcMovil ? (
          <picture className="contents">
            <source media="(max-width: 767px)" srcSet={`${base}${srcMovil}`} />
            <img ref={revisar} src={propia ? src : `${base}${src}`} alt={etiqueta ? `${alt} (${etiqueta.toLowerCase()})` : alt} loading={eager ? 'eager' : 'lazy'} decoding="async" draggable={false} onError={() => setFalloDe(src)} style={posicion ? { objectPosition: posicion } : undefined} className="absolute inset-0 h-full w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.03]" />
          </picture>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img ref={revisar} src={propia ? src : `${base}${src}`} alt={etiqueta ? `${alt} (${etiqueta.toLowerCase()})` : alt} loading={eager ? 'eager' : 'lazy'} decoding="async" draggable={false} onError={() => setFalloDe(src)} style={posicion ? { objectPosition: posicion } : undefined} className="absolute inset-0 h-full w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.03]" />
        )
      )}
      {etiqueta && <span className={`pointer-events-none absolute z-10 bg-background/80 font-medium uppercase leading-none text-secondary ${chica ? (etiquetaDerecha ? 'bottom-1 right-1' : 'bottom-1 left-1') + ' px-1 py-0.5 text-[8px] tracking-[0.06em]' : (etiquetaDerecha ? 'bottom-2.5 right-3' : 'bottom-2.5 left-3') + ' px-2 py-1 text-[10px] tracking-[0.14em]' + (etiquetaArribaMovil ? ' max-md:bottom-auto max-md:top-2.5' : '')}`}>{etiqueta}</span>}
    </div>
  )
}
