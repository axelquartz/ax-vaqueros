import Link from 'next/link'
import { Foto } from '@/tienda-muestra/components/Foto'
import { hayVariasTarifas, mx, precioDesde, rutaFoto } from '@/tienda-muestra/lib/catalogo'
import type { Pieza } from '@/tienda-muestra/tipos'

export function PiezaCard({ pieza }: { pieza: Pieza }) {
  return (
    <Link href={`/tienda-muestra/pieza/${pieza.id}`} className="group block">
      <Foto src={rutaFoto(pieza, 'sola')} alt={pieza.fotos.sola} className="aspect-square rounded-2xl" />
      <h3 className="mt-2 text-[15px] font-medium leading-snug text-foreground group-hover:underline">{pieza.nombre}</h3>
      <p className="text-sm text-secondary">{hayVariasTarifas(pieza) ? 'Desde ' : ''}<span className="font-medium text-foreground">{mx(precioDesde(pieza))}</span></p>
    </Link>
  )
}
