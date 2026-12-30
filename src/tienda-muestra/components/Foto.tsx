'use client'

import { useState } from 'react'
import { fotoDeMuestra } from '@/lib/placeholders'
import { useTienda } from '@/tienda-muestra/TiendaContext'

/**
 * Toda imagen de la tienda de muestra lleva la etiqueta "Foto de muestra". Si el archivo todavía no existe (las fotos se generan aparte, ver prompts-fotos.md),
 * se muestra un recuadro neutro con la misma etiqueta: nunca una foto de otra cosa. Dentro de un `group`, la foto se acerca muy despacio al pasar el cursor.
 */
export function Foto({ src, alt, className = '', eager = false, chica = false, posicion, etiquetaDerecha = false, etiquetaArribaMovil = false, corta = false, srcMovil }: { src: string; alt: string; className?: string; eager?: boolean; chica?: boolean; posicion?: string; etiquetaDerecha?: boolean; /** En celular, la etiqueta de muestra va arriba (la portada pone texto abajo). */ etiquetaArribaMovil?: boolean; /** Recuadro de "foto real" en su versión corta (carrito, fichas chicas). */ corta?: boolean; /** Versión (normalmente vertical) para pantallas de celular. */ srcMovil?: string }) {
  const { marca } = useTienda()
  // Tienda de un prospecto: un producto sin foto real lleva una foto de muestra genérica (solo si su giro la admite y ya hay archivo) con la etiqueta "Foto de muestra";
  // si no, el recuadro "Aquí va la foto real de tu producto". Nunca una foto de otra cosa ni un recuadro con el nombre.
  const muestra = !src ? fotoDeMuestra(marca.placeholder, alt) : null
  const origen = src || muestra || ''
  // Guarda de qué foto falló: al cambiar de foto se vuelve a intentar sola.
  const [falloDe, setFalloDe] = useState<string | null>(null)
  const fallo = falloDe === origen
  // Si la imagen ya falló antes de hidratar, el evento de error se perdió: se revisa al montarla.
  const revisar = (el: HTMLImageElement | null) => { if (el && el.complete && el.naturalWidth === 0) queueMicrotask(() => setFalloDe(origen)) }
  const base = process.env.NEXT_PUBLIC_BASE_PATH ?? ''
  // Sin foto (src vacío y sin foto de muestra) = recuadro de foto real; con foto propia (https) no se pone la etiqueta de muestra ni se antepone la ruta base.
  const sinFoto = !origen || (!!muestra && fallo), propia = /^https:\/\//.test(origen)
  const etiqueta = sinFoto ? null : muestra ? 'Foto de muestra' : propia ? null : marca.etiquetaFoto
  const peque = chica || corta
  return (
    <div className={`relative overflow-hidden bg-[linear-gradient(165deg,var(--bg-elevated,#EFE9DF),var(--bg-overlay,#E6DDCF))] ${className}`}>
      {sinFoto ? (
        <div role="img" aria-label={`${alt}. Aquí va la foto real de tu producto.`} className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 p-3 text-center" style={{ background: 'color-mix(in srgb, var(--marca, var(--brand)) 22%, var(--bg-surface))' }}>
          <span aria-hidden className="block h-px w-8" style={{ background: 'var(--marca-2, var(--marca, var(--brand)))' }} />
          <span aria-hidden className={`font-display font-semibold leading-snug text-foreground/80 ${peque ? 'text-[10px]' : 'text-base sm:text-lg'}`}>{peque ? 'Foto real de tu producto' : 'Aquí va la foto real de tu producto'}</span>
          {!peque && <span aria-hidden className="text-xs text-secondary">En tu tienda usaremos tus fotos reales.</span>}
        </div>
      ) : fallo ? (
        <div role="img" aria-label={`${alt}. Aún no hay foto.`} className="absolute inset-0 flex items-center justify-center">
          <span aria-hidden className="block h-9 w-9 rotate-45 border border-border-strong transition-transform duration-[900ms] ease-out group-hover:rotate-[60deg]" />
        </div>
      ) : (
        srcMovil ? (
          <picture className="contents">
            <source media="(max-width: 767px)" srcSet={`${base}${srcMovil}`} />
            <img ref={revisar} src={propia ? origen : `${base}${origen}`} alt={etiqueta ? `${alt} (${etiqueta.toLowerCase()})` : alt} loading={eager ? 'eager' : 'lazy'} decoding="async" draggable={false} onError={() => setFalloDe(origen)} style={posicion ? { objectPosition: posicion } : undefined} className="absolute inset-0 h-full w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.03]" />
          </picture>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img ref={revisar} src={propia ? origen : `${base}${origen}`} alt={etiqueta ? `${alt} (${etiqueta.toLowerCase()})` : alt} loading={eager ? 'eager' : 'lazy'} decoding="async" draggable={false} onError={() => setFalloDe(origen)} style={posicion ? { objectPosition: posicion } : undefined} className="absolute inset-0 h-full w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.03]" />
        )
      )}
      {etiqueta && <span className={`pointer-events-none absolute z-10 bg-background/80 font-medium uppercase leading-none text-secondary ${chica ? (etiquetaDerecha ? 'bottom-1 right-1' : 'bottom-1 left-1') + ' px-1 py-0.5 text-[8px] tracking-[0.06em]' : (etiquetaDerecha ? 'bottom-2.5 right-3' : 'bottom-2.5 left-3') + ' px-2 py-1 text-[10px] tracking-[0.14em]' + (etiquetaArribaMovil ? ' max-md:bottom-auto max-md:top-2.5' : '')}`}>{etiqueta}</span>}
    </div>
  )
}
