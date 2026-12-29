import Link from 'next/link'
import { Foto } from '@/tienda-muestra/components/Foto'
import { hayVariasTarifas, mx, precioDesde, rutaFoto } from '@/tienda-muestra/lib/catalogo'
import type { Pieza } from '@/tienda-muestra/tipos'

/** Tarjeta de pieza: al pasar el cursor, la foto cambia a la toma puesta (cada una con su etiqueta de muestra). */
export function PiezaCard({ pieza, retraso = 0, className = '' }: { pieza: Pieza; retraso?: number; className?: string }) {
  return (
    <Link href={`/tienda-muestra/pieza/${pieza.id}`} className={`axj-rise group block ${className}`} style={{ animationDelay: `${retraso}ms` }}>
      <div className="relative">
        <Foto src={rutaFoto(pieza, 'producto')} alt={pieza.fotos.producto} className="aspect-[3/4]" />
        <Foto src={rutaFoto(pieza, 'puesta')} alt={pieza.fotos.puesta} className="absolute inset-0 aspect-[3/4] opacity-0 transition-opacity duration-700 group-hover:opacity-100 group-focus-visible:opacity-100" />
        <span className="absolute right-0 top-0 translate-y-1 bg-foreground px-3 py-2 text-[10px] font-bold uppercase tracking-[0.16em] text-inverse opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">Ver pieza</span>
      </div>
      <div className="mt-4 flex items-baseline justify-between gap-3">
        <h3 className="text-[13px] font-bold uppercase tracking-[0.12em] text-foreground">{pieza.nombre}</h3>
        <p className="shrink-0 text-sm font-semibold text-foreground">{hayVariasTarifas(pieza) ? 'Desde ' : ''}{mx(precioDesde(pieza))}</p>
      </div>
    </Link>
  )
}
