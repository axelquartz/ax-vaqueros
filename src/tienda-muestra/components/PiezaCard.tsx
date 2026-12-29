import Link from 'next/link'
import { Foto } from '@/tienda-muestra/components/Foto'
import { hayVariasTarifas, mx, precioDesde, rutaFoto } from '@/tienda-muestra/lib/catalogo'
import type { Pieza } from '@/tienda-muestra/tipos'

export function PiezaCard({ pieza, retraso = 0 }: { pieza: Pieza; retraso?: number }) {
  return (
    <Link href={`/tienda-muestra/pieza/${pieza.id}`} className="axj-rise group block" style={{ animationDelay: `${retraso}ms` }}>
      <Foto src={rutaFoto(pieza, 'producto')} alt={pieza.fotos.producto} className="aspect-[3/4]" />
      <h3 className="mt-4 text-[13px] font-medium uppercase tracking-[0.14em] text-foreground">{pieza.nombre}</h3>
      <p className="mt-1 text-sm text-secondary">{hayVariasTarifas(pieza) ? 'Desde ' : ''}{mx(precioDesde(pieza))}</p>
    </Link>
  )
}
