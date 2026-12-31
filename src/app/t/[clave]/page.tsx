import Link from 'next/link'
import { notFound } from 'next/navigation'
import { heroDeTienda } from '@/lib/heros'
import { cargarTienda } from '@/lib/tiendaPaquete'
import { PiezaCard } from '@/tienda-muestra/components/PiezaCard'
import { CONTENEDOR, BTN_PRIMARIO, ETIQUETA, TITULO } from '@/tienda-muestra/estilos'
import { piezasDe } from '@/tienda-muestra/lib/catalogo'

export default async function InicioTienda({ params }: { params: Promise<{ clave: string }> }) {
  const { clave } = await params
  const t = await cargarTienda(clave)
  if (t.estado !== 'ok') notFound()
  const { datos, paquete } = t
  const { catalogo, marca, base } = datos
  const varias = catalogo.colecciones.length > 1
  // Portada genérica del giro (de muestra), en el fondo de la tienda: solo si lleva foto de muestra para sus productos.
  const hero = heroDeTienda(paquete.placeholder, paquete.fondo ?? 'beige')
  const rutaBase = process.env.NEXT_PUBLIC_BASE_PATH ?? ''
  return (
    <div>
      <section aria-label="Presentación" className={`${CONTENEDOR} axj-rise py-6 text-center sm:py-12`}>
        <p className={ETIQUETA}>{marca.lema}</p>
        <h1 className={`${TITULO} mt-6 text-5xl sm:text-7xl xl:text-8xl`}>{marca.nombre}</h1>
        {paquete.historia && <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-secondary">{paquete.historia}</p>}
        <p className="mt-8"><a href="#productos" className={BTN_PRIMARIO}>Ver los productos</a></p>
        <p role="note" className="mx-auto mt-6 max-w-xl text-xs leading-relaxed text-secondary">
          {paquete.nivel === 'A' ? 'Así se vería esta tienda con su marca. Los productos y precios son de ejemplo.' : 'Así se vería esta tienda con su marca. Los productos marcados «Ejemplo» son ficticios.'}
        </p>
      </section>

      {paquete.portada ? (
        <section aria-label="Portada" className={`${CONTENEDOR} axj-rise pt-2`}>
          <div className="relative aspect-[16/8] overflow-hidden bg-[var(--bg-elevated)] sm:aspect-[21/9]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={paquete.portada} alt={`Foto de ${marca.nombre}`} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
          </div>
        </section>
      ) : hero && (
        <section aria-label="Portada de muestra" className={`${CONTENEDOR} axj-rise pt-2`}>
          <div className="relative aspect-[16/8] overflow-hidden bg-[var(--bg-elevated)] sm:aspect-[21/9]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${rutaBase}${hero}`} alt="Fotografía de muestra de productos del giro" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
            <span className="absolute right-3 top-3 bg-black/55 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-white backdrop-blur-sm">Foto de muestra</span>
          </div>
        </section>
      )}

      {varias && (
        <section aria-label="Colecciones" className={`${CONTENEDOR} pt-10`}>
          <div className="flex flex-wrap justify-center gap-3">
            {catalogo.colecciones.map(c => (
              <Link key={c.id} href={`${base}/coleccion/${c.id}`} className="inline-flex min-h-[44px] items-center border border-foreground px-5 text-xs font-bold uppercase tracking-[0.16em] text-foreground transition-colors hover:bg-foreground hover:text-inverse">
                {c.nombre} <span className="ml-2 text-secondary">({piezasDe(c.id, catalogo).length})</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section id="productos" aria-label="Productos" className={`${CONTENEDOR} scroll-mt-8 pt-16 sm:pt-20`}>
        <h2 className={`${TITULO} text-4xl sm:text-6xl`}>Productos</h2>
        <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-12 lg:grid-cols-3 xl:grid-cols-4 xl:gap-x-8">
          {catalogo.piezas.map((p, i) => <PiezaCard key={p.id} pieza={p} retraso={Math.min(i, 8) * 70} />)}
        </div>
      </section>
    </div>
  )
}
