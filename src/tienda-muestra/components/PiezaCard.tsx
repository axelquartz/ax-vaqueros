'use client'

import Link from 'next/link'
import { BotonFavorito } from '@/tienda-muestra/components/BotonFavorito'
import { Foto } from '@/tienda-muestra/components/Foto'
import { palabrasDe, useTienda } from '@/tienda-muestra/TiendaContext'
import { hayVariasTarifas, mx, precioDesde, rutaFoto } from '@/tienda-muestra/lib/catalogo'
import type { Pieza } from '@/tienda-muestra/tipos'

/**
 * Tarjeta de pieza, a la manera de una boutique: foto grande, nombre en serif y precio centrados. Al pasar el cursor, la foto cambia a la toma puesta y sube una
 * franja "Ver"; el corazón de favoritos va FUERA del enlace (un botón dentro de un enlace no es válido y se activaría los dos).
 */
export function PiezaCard({ pieza, retraso = 0, className = '' }: { pieza: Pieza; retraso?: number; className?: string }) {
  const { base, marca } = useTienda()
  const conPuesta = (pieza.vistas ?? ['producto', 'detalle', 'puesta']).includes('puesta')
  return (
    <div className={`axj-rise group relative ${className}`} style={{ animationDelay: `${retraso}ms` }}>
      <Link href={`${base}/pieza/${pieza.id}`} className="block">
        <div className="relative overflow-hidden">
          <Foto src={rutaFoto(pieza, 'producto')} alt={pieza.fotos.producto} className="aspect-[3/4]" />
          {/* Segunda foto: va en su propia capa absoluta (la capa, no la foto, lleva la posición), así no ocupa lugar en la tarjeta y solo cambia con la opacidad al pasar el cursor. */}
          {conPuesta && (
            <div aria-hidden className="absolute inset-0 opacity-0 transition-opacity duration-700 group-hover:opacity-100 group-focus-within:opacity-100">
              <Foto src={rutaFoto(pieza, 'puesta')} alt={pieza.fotos.puesta} className="h-full w-full" />
            </div>
          )}
          <span aria-hidden className="absolute inset-x-0 bottom-0 translate-y-full bg-background/92 py-3.5 text-center text-[11px] font-bold uppercase tracking-[0.22em] text-foreground transition-transform duration-500 group-hover:translate-y-0">Ver {palabrasDe(marca.unidad).uno}</span>
        </div>
        <div className="mt-5 text-center">
          <h3 className="font-display text-[1.35rem] font-medium leading-tight text-foreground underline-offset-[5px] decoration-border-strong group-hover:underline">{pieza.nombre}{pieza.ejemplo && <span className="ml-2 inline-block border border-foreground/30 px-1.5 py-0.5 align-middle font-sans text-[9px] font-semibold uppercase tracking-[0.08em] text-secondary">Ejemplo</span>}</h3>
          <p className="mt-1.5 text-sm tracking-wide text-secondary">{hayVariasTarifas(pieza) ? 'Desde ' : ''}<span className="font-semibold text-foreground">{mx(precioDesde(pieza))}</span></p>
        </div>
      </Link>
      <BotonFavorito piezaId={pieza.id} nombre={pieza.nombre} className="absolute right-3 top-3 z-10" />
    </div>
  )
}
