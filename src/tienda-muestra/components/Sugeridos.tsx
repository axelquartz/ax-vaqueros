'use client'

import { PiezaCard } from '@/tienda-muestra/components/PiezaCard'
import { piezasSugeridas } from '@/tienda-muestra/lib/buscar'
import { palabrasDe, useTienda } from '@/tienda-muestra/TiendaContext'
import { ETIQUETA, TITULO } from '@/tienda-muestra/estilos'
import type { Pieza } from '@/tienda-muestra/tipos'

/** "También te puede gustar": hasta cuatro piezas más (dos de la misma colección y otras para descubrir), debajo de la ficha. */
export function Sugeridos({ pieza }: { pieza: Pick<Pieza, 'id' | 'coleccion'> }) {
  const { catalogo, marca } = useTienda()
  const lista = piezasSugeridas(catalogo, pieza, 4)
  if (!lista.length) return null
  return (
    <section aria-labelledby="sugeridos" className="mt-24 border-t border-border pt-16 sm:mt-32 sm:pt-20">
      <p className={`${ETIQUETA} text-center`}>Para completar tu elección</p>
      <h2 id="sugeridos" className={`${TITULO} mt-4 text-center text-4xl sm:text-6xl`}>También te puede gustar</h2>
      <p className="sr-only">Más {palabrasDe(marca.unidad).otros} de la tienda</p>
      <div className="mt-12 grid grid-cols-2 gap-x-5 gap-y-12 lg:grid-cols-4 xl:gap-x-8">
        {lista.map((p, i) => <PiezaCard key={p.id} pieza={p} retraso={i * 90} />)}
      </div>
    </section>
  )
}
