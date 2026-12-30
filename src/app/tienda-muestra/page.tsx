import Link from 'next/link'
import brand from '@/tienda-muestra/data/brand.json'
import { BandaCupon } from '@/tienda-muestra/components/BandaCupon'
import { Beneficios } from '@/tienda-muestra/components/Beneficios'
import { Carrusel } from '@/tienda-muestra/components/Carrusel'
import { Foto } from '@/tienda-muestra/components/Foto'
import { PiezaCard } from '@/tienda-muestra/components/PiezaCard'
import { Revelar } from '@/tienda-muestra/components/Revelar'
import { catalogo, piezasDe, rutaFoto } from '@/tienda-muestra/lib/catalogo'
import { CONTENEDOR, ETIQUETA, TITULO } from '@/tienda-muestra/estilos'

/** Lo que de verdad ofrece esta tienda de muestra (nada inventado), en una cinta que corre sola. */
const CINTA = ['Precios con todo incluido', 'Envío hasta tu hogar', 'Tarjetas de regalo', 'Empaque de regalo opcional', 'Cupón de ejemplo MUESTRA10', 'Elige tu largo, tu material o tu color', 'Tienda de muestra hecha por Ax Robles']

const BTN_CLARO = 'inline-flex h-14 items-center justify-center bg-inverse px-10 text-xs font-bold uppercase tracking-[0.2em] text-foreground transition-opacity duration-300 hover:opacity-85'
const BTN_CLARO_LINEA = 'inline-flex h-14 items-center justify-center border border-inverse/60 px-10 text-xs font-bold uppercase tracking-[0.2em] text-inverse transition-colors duration-300 hover:bg-inverse hover:text-foreground'

export default function InicioMuestra() {
  const h = brand.hero, ed = brand.editorial
  const sinBolsas = catalogo.piezas.filter(p => p.coleccion !== 'bolsas')
  const deseadas = [sinBolsas[0], sinBolsas[3], sinBolsas[5], sinBolsas[2], sinBolsas[7], sinBolsas[4], sinBolsas[1], sinBolsas[8]].filter(Boolean)
  return (
    <div className="-mt-10 sm:-mt-14">
      {/* Portada oscura, de lado a lado: la foto a la derecha, el mensaje a la izquierda sobre un degradado que la funde con el fondo. */}
      <section aria-label="Presentación" className="axj-oscuro relative isolate overflow-hidden bg-foreground text-inverse">
        <div className="axj-kb relative md:absolute md:inset-0 md:-z-20">
          <Foto src="/images/tienda-muestra/portada.webp" alt="Mujer de perfil con un collar de perlas barrocas y un brazalete de oro satinado" eager etiquetaDerecha posicion="74% center" className="aspect-[4/5] w-full md:aspect-auto md:h-full" />
          {/* Celular: la foto se funde con el fondo oscuro hacia abajo, y el texto empieza sobre ese degradado */}
          <div aria-hidden className="absolute inset-x-0 bottom-0 h-[72%] bg-gradient-to-b from-transparent via-foreground/80 to-foreground md:hidden" />
        </div>
        {/* Escritorio: degradado de izquierda a derecha que funde el texto con la foto */}
        <div aria-hidden className="absolute inset-0 -z-10 hidden bg-[linear-gradient(90deg,rgba(27,24,21,.97)_0%,rgba(27,24,21,.86)_34%,rgba(27,24,21,.28)_70%,rgba(27,24,21,.12)_100%)] md:block" />
        <div className={`${CONTENEDOR} relative -mt-28 pb-16 sm:-mt-40 md:mt-0 md:flex md:min-h-[min(92vh,860px)] md:flex-col md:justify-center md:py-24`}>
          <div className="max-w-[58rem]">
            <p className="axj-hero-1 axj-caps text-[11px] text-inverse/80 sm:text-xs">{h.etiqueta}</p>
            <h1 className="axj-hero-2 font-display mt-5 text-[3.2rem] leading-[0.98] sm:text-7xl xl:text-[6.4rem]">{h.titulo[0]}<br /><em className="text-inverse/90">{h.titulo[1]}</em></h1>
            <p className="axj-hero-3 mt-7 max-w-[28rem] text-base leading-relaxed text-inverse/80 sm:mt-8 sm:text-lg">{h.texto}</p>
            <div className="axj-hero-4 mt-9 flex flex-wrap items-center gap-4 sm:mt-10">
              <a href="#colecciones" className={BTN_CLARO}>{h.cta}</a>
              <a href="#lo-mas-deseado" className={BTN_CLARO_LINEA}>Lo más deseado</a>
            </div>
            <ul aria-label="Lo que ofrece la tienda" className="axj-hero-4 mt-12 flex flex-wrap gap-x-9 gap-y-2 border-t border-inverse/25 pt-6 text-[11px] font-semibold uppercase tracking-[0.2em] text-inverse/75 sm:mt-14">
              <li>Envío hasta tu hogar</li><li>Empaque de regalo</li><li>Tarjetas de regalo</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Cinta que corre sola */}
      <div aria-label="Lo que ofrece la tienda" role="region" className="overflow-hidden border-b border-border bg-background py-5 text-foreground">
        <div className="axj-marquee flex w-max">
          {[0, 1].map(k => (
            <ul key={k} aria-hidden={k === 1} className="flex shrink-0 items-center">
              {CINTA.map(t => <li key={t} className="flex items-center whitespace-nowrap px-8 text-[11px] font-semibold uppercase tracking-[0.26em]">{t}<span aria-hidden className="ml-16 text-foreground/35">◆</span></li>)}
            </ul>
          ))}
        </div>
      </div>

      {/* Colecciones */}
      <section id="colecciones" aria-label="Colecciones" className={`${CONTENEDOR} scroll-mt-8 pt-24 sm:pt-36`}>
        <Revelar>
          <p className={`${ETIQUETA} text-center`}>Cuatro maneras de llevarlas</p>
          <h2 className={`${TITULO} mt-5 text-center text-5xl sm:text-7xl`}>Colecciones</h2>
        </Revelar>
        <div className="mt-16 grid gap-x-6 gap-y-16 sm:grid-cols-2 xl:grid-cols-4">
          {catalogo.colecciones.map((c, i) => {
            const p = piezasDe(c.id)[0]
            return (
              <Revelar key={c.id} retraso={i * 110}>
                <Link href={`/tienda-muestra/coleccion/${c.id}`} className="group block">
                  <div className="overflow-hidden"><Foto src={rutaFoto(p, 'producto')} alt={p.fotos.producto} className="aspect-[3/4]" /></div>
                  <div className="mt-6 flex items-end justify-between gap-4 border-b border-foreground/80 pb-4">
                    <h3 className="font-display text-4xl leading-none text-foreground">{c.nombre}</h3>
                    <span className="mb-1 text-2xl text-foreground transition-transform duration-500 group-hover:translate-x-2" aria-hidden>→</span>
                  </div>
                  <p className="mt-3 text-sm text-secondary">{c.descripcion}</p>
                </Link>
              </Revelar>
            )
          })}
        </div>
      </section>

      {/* Lo más deseado, que se desliza */}
      <section id="lo-mas-deseado" aria-labelledby="deseado" className={`${CONTENEDOR} scroll-mt-8 pt-28 sm:pt-40`}>
        <Revelar>
          <p className={`${ETIQUETA} text-center`}>Las que más se guardan</p>
          <h2 id="deseado" className={`${TITULO} mt-5 mb-12 text-center text-5xl sm:text-7xl`}>Lo más deseado</h2>
        </Revelar>
        <Carrusel etiqueta="Lo más deseado">
          {deseadas.map(p => <PiezaCard key={p.id} pieza={p} className="w-[68vw] shrink-0 snap-start sm:w-[40vw] lg:w-[27vw] 2xl:w-[21vw]" />)}
        </Carrusel>
      </section>

      {/* Editorial oscuro: por qué esta tienda se siente distinta */}
      <section aria-labelledby="editorial" className="axj-oscuro mt-28 bg-foreground text-inverse sm:mt-40">
        <div className="grid md:grid-cols-2">
          <Foto src="/images/tienda-muestra/portada-duo.webp" alt="Dos mujeres de espaldas, con un arete de ágata y un collar de media luna" posicion="62% center" className="aspect-[4/5] md:aspect-auto md:min-h-[44rem]" />
          <div className="flex flex-col justify-center gap-8 px-7 py-16 sm:px-14 lg:px-24">
            <p className="axj-caps text-[11px] text-inverse/70">{ed.etiqueta}</p>
            <h2 id="editorial" className="font-display text-5xl leading-[1.02] sm:text-6xl xl:text-7xl">{ed.titulo}</h2>
            {ed.parrafos.map(t => <p key={t} className="max-w-md text-base leading-relaxed text-inverse/75">{t}</p>)}
            <p><a href="#colecciones" className="inline-flex min-h-[44px] items-center border-b border-inverse/60 pb-1 text-xs font-bold uppercase tracking-[0.2em] text-inverse transition-colors hover:border-inverse">{ed.cta}</a></p>
          </div>
        </div>
      </section>

      {/* Beneficios */}
      <section id="beneficios" aria-label="Beneficios" className={`${CONTENEDOR} py-24 sm:py-32`}>
        <Revelar><Beneficios /></Revelar>
      </section>

      <Revelar><BandaCupon /></Revelar>
    </div>
  )
}
