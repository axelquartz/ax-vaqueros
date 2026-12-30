import Link from 'next/link'
import { notFound } from 'next/navigation'
import { cargarTienda } from '@/lib/tiendaPaquete'
import { PiezaCard } from '@/tienda-muestra/components/PiezaCard'
import { CONTENEDOR, ENLACE, ETIQUETA, TITULO } from '@/tienda-muestra/estilos'
import { piezasDe } from '@/tienda-muestra/lib/catalogo'

export default async function ColeccionTienda({ params }: { params: Promise<{ clave: string; id: string }> }) {
  const { clave, id } = await params
  const t = await cargarTienda(clave)
  if (t.estado !== 'ok') notFound()
  const { catalogo, base } = t.datos
  const c = catalogo.colecciones.find(x => x.id === id)
  if (!c) notFound()
  return (
    <div className={CONTENEDOR}>
      <header className="axj-rise text-center">
        <nav aria-label="Ruta" className={ETIQUETA}><Link href={base} className={`${ENLACE} inline-flex min-h-[44px] items-center`}>Inicio</Link></nav>
        <h1 className={`${TITULO} mt-8 text-5xl sm:text-7xl xl:text-8xl`}>{c.nombre}</h1>
      </header>
      <div className="mt-16 grid grid-cols-2 gap-x-5 gap-y-12 lg:grid-cols-3 xl:gap-x-8">
        {piezasDe(c.id, catalogo).map((p, i) => <PiezaCard key={p.id} pieza={p} retraso={i * 100} />)}
      </div>
    </div>
  )
}
