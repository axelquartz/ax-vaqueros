import Link from 'next/link'
import brand from '@/tienda-muestra/data/brand.json'
import { BandaCupon } from '@/tienda-muestra/components/BandaCupon'
import { Carrusel } from '@/tienda-muestra/components/Carrusel'
import { Foto } from '@/tienda-muestra/components/Foto'
import { PiezaCard } from '@/tienda-muestra/components/PiezaCard'
import { BotonAbrirCupon } from '@/tienda-muestra/components/BotonAbrirCupon'
import { Revelar } from '@/tienda-muestra/components/Revelar'
import { catalogo, piezasDe, rutaFoto } from '@/tienda-muestra/lib/catalogo'
import { CONTENEDOR, BTN_PRIMARIO, ETIQUETA, TITULO } from '@/tienda-muestra/estilos'

/** Lo que de verdad ofrece esta tienda de muestra (nada inventado), en una cinta que corre sola. */
const CINTA = ['Precios con todo incluido', 'Empaque de regalo opcional', 'Envío fijo en Guadalajara', 'Cupón de ejemplo MUESTRA10', 'Elige tu largo, tu material o tu color', 'Tienda de muestra hecha por Ax Robles']

export default function InicioMuestra() {
  const conFotos = catalogo.piezas.filter(p => p.coleccion !== 'bolsas')
  return (
    <div>
      {/* Portada de lado a lado */}
      <section aria-label="Presentación" className="axj-rise">
        <div className={`${CONTENEDOR} py-6 text-center md:hidden`}>
          <p className={ETIQUETA}>{brand.lema}</p>
          <h1 className={`${TITULO} mt-6 text-[3.4rem]`}>Piezas para todos los días</h1>
          <p className="mt-8 flex flex-col items-center gap-3"><a href="#colecciones" className={BTN_PRIMARIO}>Comprar ahora</a></p>
        </div>
        <div className="axj-kb relative mt-8 md:mt-0">
          <Foto src="/images/tienda-muestra/portada.webp" alt="Mujer de perfil con un collar de perlas barrocas y un brazalete de oro satinado" eager className="aspect-[16/9] w-full md:max-h-[88vh]" />
          <div className="absolute inset-y-0 left-0 hidden w-[48%] flex-col justify-center gap-8 pl-[6%] md:flex">
            <p className={`${ETIQUETA} !text-foreground`}>{brand.lema}</p>
            <h1 className={`${TITULO} text-6xl lg:text-8xl 2xl:text-[8.5rem]`}>Piezas para todos los días</h1>
            <div className="flex flex-wrap items-center gap-4">
              <a href="#colecciones" className={BTN_PRIMARIO}>Comprar ahora</a>
              <BotonAbrirCupon />
            </div>
          </div>
        </div>
      </section>

      {/* Cinta que corre sola */}
      <div aria-label="Lo que ofrece la tienda" role="region" className="overflow-hidden border-y border-foreground bg-foreground py-4 text-inverse">
        <div className="axj-marquee flex w-max">
          {[0, 1].map(k => (
            <ul key={k} aria-hidden={k === 1} className="flex shrink-0 items-center">
              {CINTA.map(t => <li key={t} className="flex items-center whitespace-nowrap px-8 text-xs font-bold uppercase tracking-[0.2em]">{t}<span aria-hidden className="ml-16 text-inverse/50">◆</span></li>)}
            </ul>
          ))}
        </div>
      </div>

      {/* Colecciones */}
      <section id="colecciones" aria-label="Colecciones" className={`${CONTENEDOR} scroll-mt-8 pt-24 sm:pt-32`}>
        <Revelar><h2 className={`${TITULO} text-5xl sm:text-7xl`}>Colecciones</h2></Revelar>
        <div className="mt-12 grid gap-x-6 gap-y-14 sm:grid-cols-2 xl:grid-cols-4">
          {catalogo.colecciones.map((c, i) => {
            const p = piezasDe(c.id)[0]
            return (
              <Revelar key={c.id} retraso={i * 110}>
                <Link href={`/tienda-muestra/coleccion/${c.id}`} className="group block">
                  <Foto src={rutaFoto(p, 'producto')} alt={p.fotos.producto} className="aspect-[3/4]" />
                  <div className="mt-5 flex items-end justify-between gap-4">
                    <h3 className="font-display text-4xl font-extrabold uppercase leading-none tracking-[-0.01em] text-foreground">{c.nombre}</h3>
                    <span className="mb-1 text-2xl font-bold text-foreground transition-transform duration-500 group-hover:translate-x-2" aria-hidden>→</span>
                  </div>
                  <p className="mt-2 text-sm text-secondary">{c.descripcion}</p>
                </Link>
              </Revelar>
            )
          })}
        </div>
      </section>

      <div className="mt-24 sm:mt-32"><Revelar><BandaCupon /></Revelar></div>

      {/* Selección, que se desliza */}
      <section aria-labelledby="seleccion" className={`${CONTENEDOR} pt-24 sm:pt-32`}>
        <Revelar><h2 id="seleccion" className={`${TITULO} mb-10 text-5xl sm:text-7xl`}>Selección</h2></Revelar>
        <Carrusel etiqueta="Selección de piezas">
          {conFotos.map(p => <PiezaCard key={p.id} pieza={p} className="w-[68vw] shrink-0 snap-start sm:w-[40vw] lg:w-[27vw] 2xl:w-[21vw]" />)}
        </Carrusel>
      </section>
    </div>
  )
}
