import Link from 'next/link'
import { notFound } from 'next/navigation'
import { catalogo, piezasDe } from '@/tienda-muestra/lib/catalogo'
import { PiezaCard } from '@/tienda-muestra/components/PiezaCard'
import { CONTENEDOR, ENLACE, ETIQUETA, TITULO } from '@/tienda-muestra/estilos'

export function generateStaticParams() { return catalogo.colecciones.map(c => ({ id: c.id })) }

export default async function ColeccionMuestra({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const c = catalogo.colecciones.find(x => x.id === id)
  if (!c) notFound()
  return (
    <div className={CONTENEDOR}>
      <header className="axj-rise text-center">
        <nav aria-label="Ruta" className={ETIQUETA}><Link href="/tienda-muestra" className={`${ENLACE} inline-flex min-h-[44px] items-center`}>Inicio</Link></nav>
        <h1 className={`${TITULO} mt-8 text-6xl sm:text-8xl xl:text-[9rem]`}>{c.nombre}</h1>
        <p className="mt-5 text-sm text-secondary">{c.descripcion}</p>
      </header>
      <div className="mt-20 grid grid-cols-2 gap-x-5 gap-y-14 lg:grid-cols-3 xl:gap-x-8">
        {piezasDe(c.id).map((p, i) => <PiezaCard key={p.id} pieza={p} retraso={i * 100} />)}
      </div>
    </div>
  )
}
