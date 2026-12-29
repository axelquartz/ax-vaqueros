import Link from 'next/link'
import brand from '@/tienda-muestra/data/brand.json'
import { catalogo, piezasDe } from '@/tienda-muestra/lib/catalogo'
import { PiezaCard } from '@/tienda-muestra/components/PiezaCard'

export default function InicioMuestra() {
  return (
    <div className="space-y-12">
      <section aria-label="Presentación" className="pt-2">
        <p className="text-sm text-secondary">{brand.lema}</p>
        <h1 className="mt-1 font-display text-4xl font-semibold leading-tight text-foreground sm:text-5xl">Piezas para usar todos los días</h1>
        <p className="mt-3 max-w-xl text-secondary">Aretes, collares, pulseras y bolsas. Elige tu color, tu material o tu largo, arma tu pedido y mira cómo se calcula tu envío.</p>
      </section>
      {catalogo.colecciones.map(c => (
        <section key={c.id} aria-labelledby={`col-${c.id}`}>
          <div className="flex items-baseline justify-between gap-3">
            <div>
              <h2 id={`col-${c.id}`} className="font-display text-2xl font-semibold text-foreground">{c.nombre}</h2>
              <p className="text-sm text-secondary">{c.descripcion}</p>
            </div>
            <Link href={`/tienda-muestra/coleccion/${c.id}`} className="shrink-0 text-sm text-brand-ink underline underline-offset-2">Ver todo</Link>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3">
            {piezasDe(c.id).map(p => <PiezaCard key={p.id} pieza={p} />)}
          </div>
        </section>
      ))}
    </div>
  )
}
