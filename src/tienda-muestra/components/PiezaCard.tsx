'use client'

import Link from 'next/link'
import { Foto } from '@/tienda-muestra/components/Foto'
import { useTienda } from '@/tienda-muestra/TiendaContext'
import { hayVariasTarifas, mx, precioDesde, rutaFoto } from '@/tienda-muestra/lib/catalogo'
import type { Pieza } from '@/tienda-muestra/tipos'

/** Tarjeta de pieza: al pasar el cursor, la foto cambia a la toma puesta (cada una con su etiqueta de muestra). */
export function PiezaCard({ pieza, retraso = 0, className = '' }: { pieza: Pieza; retraso?: number; className?: string }) {
  const { base } = useTienda()
  const conPuesta = (pieza.vistas ?? ['producto', 'detalle', 'puesta']).includes('puesta')
  return (
    <Link href={`${base}/pieza/${pieza.id}`} className={`axj-rise group block ${className}`} style={{ animationDelay: `${retraso}ms` }}>
      <div className="relative">
        <Foto src={rutaFoto(pieza, 'producto')} alt={pieza.fotos.producto} className="aspect-[3/4]" />
        {/* Segunda foto: va en su propia capa absoluta (la capa, no la foto, lleva la posición), así no ocupa lugar en la tarjeta y solo cambia con la opacidad al pasar el cursor. */}
        {conPuesta && (
          <div aria-hidden className="absolute inset-0 opacity-0 transition-opacity duration-700 group-hover:opacity-100 group-focus-visible:opacity-100">
            <Foto src={rutaFoto(pieza, 'puesta')} alt={pieza.fotos.puesta} className="h-full w-full" />
          </div>
        )}
        <span className="absolute right-0 top-0 translate-y-1 bg-foreground px-3 py-2 text-xs font-bold uppercase tracking-[0.16em] text-inverse opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">Ver pieza</span>
      </div>
      <div className="mt-4 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-3">
        <h3 className="text-[13px] font-bold uppercase tracking-[0.12em] text-foreground underline-offset-4 group-hover:underline group-focus-visible:underline">{pieza.nombre}{pieza.ejemplo && <span className="ml-2 inline-block border border-foreground/30 px-1.5 py-0.5 align-middle text-[9px] font-semibold tracking-[0.08em] text-secondary">Ejemplo</span>}</h3>
        <p className="text-sm font-semibold text-foreground sm:shrink-0">{hayVariasTarifas(pieza) ? 'Desde ' : ''}{mx(precioDesde(pieza))}</p>
      </div>
    </Link>
  )
}
