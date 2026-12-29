import Link from 'next/link'
import { notFound } from 'next/navigation'
import { catalogo, piezasDe } from '@/tienda-muestra/lib/catalogo'
import { PiezaCard } from '@/tienda-muestra/components/PiezaCard'

export function generateStaticParams() { return catalogo.colecciones.map(c => ({ id: c.id })) }

export default async function ColeccionMuestra({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const c = catalogo.colecciones.find(x => x.id === id)
  if (!c) notFound()
  return (
    <div>
      <nav aria-label="Ruta" className="text-sm text-secondary"><Link href="/tienda-muestra" className="underline underline-offset-2">Inicio</Link> / {c.nombre}</nav>
      <h1 className="mt-2 font-display text-4xl font-semibold text-foreground">{c.nombre}</h1>
      <p className="mt-1 text-secondary">{c.descripcion}</p>
      <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3">
        {piezasDe(c.id).map(p => <PiezaCard key={p.id} pieza={p} />)}
      </div>
    </div>
  )
}
