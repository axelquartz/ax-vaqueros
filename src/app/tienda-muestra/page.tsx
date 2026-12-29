import Link from 'next/link'
import brand from '@/tienda-muestra/data/brand.json'
import { Foto } from '@/tienda-muestra/components/Foto'
import { catalogo, piezasDe, rutaFoto } from '@/tienda-muestra/lib/catalogo'
import { PiezaCard } from '@/tienda-muestra/components/PiezaCard'
import { ENLACE, ETIQUETA, TITULO } from '@/tienda-muestra/estilos'

export default function InicioMuestra() {
  const seleccion = catalogo.colecciones.map(c => piezasDe(c.id)[1])
  return (
    <div className="space-y-28 sm:space-y-40">
      <section aria-label="Presentación" className="axj-rise py-6 text-center sm:py-16">
        <p className={ETIQUETA}>{brand.lema}</p>
        <h1 className={`${TITULO} mx-auto mt-8 max-w-3xl text-[3.25rem] sm:text-8xl`}>Piezas para todos los días</h1>
        <p className="mt-10"><a href="#colecciones" className={`${ETIQUETA} !text-foreground ${ENLACE}`}>Ver las colecciones</a></p>
        <Foto src="/images/tienda-muestra/portada.webp" alt="Brazalete de oro satinado y collar de perlas barrocas sobre piedra caliza" eager className="mt-16 aspect-[16/9]" />
      </section>

      <section id="colecciones" aria-label="Colecciones" className="grid scroll-mt-8 gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-4">
        {catalogo.colecciones.map((c, i) => {
          const p = piezasDe(c.id)[0]
          return (
            <Link key={c.id} href={`/tienda-muestra/coleccion/${c.id}`} className="axj-rise group block" style={{ animationDelay: `${i * 120}ms` }}>
              <Foto src={rutaFoto(p, 'producto')} alt={p.fotos.producto} className="aspect-[3/4]" />
              <h2 className="mt-5 font-display text-3xl font-light text-foreground">{c.nombre}</h2>
              <span className={`${ETIQUETA} mt-1 inline-block transition-colors duration-500 group-hover:text-foreground`}>Ver colección</span>
            </Link>
          )
        })}
      </section>

      <section aria-labelledby="seleccion">
        <h2 id="seleccion" className={`${TITULO} text-center text-4xl sm:text-5xl`}>Selección</h2>
        <div className="mt-14 grid grid-cols-2 gap-x-5 gap-y-14 lg:grid-cols-4">
          {seleccion.map((p, i) => <PiezaCard key={p.id} pieza={p} retraso={i * 100} />)}
        </div>
      </section>
    </div>
  )
}
