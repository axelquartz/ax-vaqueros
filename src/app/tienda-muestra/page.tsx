import Link from 'next/link'
import brand from '@/tienda-muestra/data/brand.json'
import { BandaCupon } from '@/tienda-muestra/components/BandaCupon'
import { Beneficios } from '@/tienda-muestra/components/Beneficios'
import { Carrusel } from '@/tienda-muestra/components/Carrusel'
import { Foto } from '@/tienda-muestra/components/Foto'
import { Portada, type Diapositiva } from '@/tienda-muestra/components/Portada'
import { PiezaCard } from '@/tienda-muestra/components/PiezaCard'
import { Revelar } from '@/tienda-muestra/components/Revelar'
import { catalogo, piezaPorId, piezasDe, precioDesde, rutaFoto } from '@/tienda-muestra/lib/catalogo'
import { CONTENEDOR, ETIQUETA, TITULO } from '@/tienda-muestra/estilos'

/** Lo que de verdad ofrece esta tienda de muestra (nada inventado), en una cinta que corre sola. */
const CINTA = ['Precios con todo incluido', 'Envío hasta tu hogar', 'Tarjetas de regalo', 'Empaque de regalo opcional', 'Cupón de ejemplo MUESTRA10', 'Elige tu largo, tu material o tu color', 'Tienda de muestra hecha por Ax Robles']

/** La campaña de la portada: tres fotos de la marca y la pieza que luce cada una. En escritorio, las fotos con las joyas al centro se corren a la derecha para que no queden bajo el texto. */
const CAMPANA: { src: string; movil?: string; alt: string; posicion: string; escritorio?: string; pieza?: string; coleccion?: string }[] = [
  { src: '/images/tienda-muestra/campana-jardin.webp', movil: '/images/tienda-muestra/campana-jardin-movil.webp', alt: 'Mujer con abrigo camel y guantes caminando por un jardín francés frente a un château, con brazalete, anillo y aretes de oro', posicion: '50% center', coleccion: 'aretes' },
  { src: '/images/tienda-muestra/campana-sombra.webp', alt: 'Retrato en penumbra de una mujer de perfil con un ear cuff de oro y una cadena fina', posicion: '93% center', coleccion: 'aretes' },
  { src: '/images/tienda-muestra/campana-biblioteca.webp', movil: '/images/tienda-muestra/campana-biblioteca-movil.webp', alt: 'Mujer en una biblioteca de madera, sentada en un sillón de cuero, con un anillo de sello, brazaletes y aretes de oro', posicion: '50% center', coleccion: 'pulseras' },
  { src: '/images/tienda-muestra/portada.webp', alt: 'Mujer de perfil con un collar de perlas barrocas y un brazalete de oro satinado', posicion: '74% center', pieza: 'collar-cuentas' },
  { src: '/images/tienda-muestra/portada-duo.webp', alt: 'Dos mujeres de espaldas, con un arete de ágata y un collar de media luna', posicion: '70% center', escritorio: 'md:origin-left md:scale-[1.14]', pieza: 'aretes-agata' },
  { src: '/images/tienda-muestra/portada-mano.webp', alt: 'Una mano junto a un brazalete de oro y un collar de perlas sobre lino', posicion: '62% center', escritorio: 'md:origin-[0%_55%] md:scale-[1.32]', pieza: 'pulsera-brazalete' },
]

export default function InicioMuestra() {
  const h = brand.hero, ed = brand.editorial
  const diapositivas: Diapositiva[] = CAMPANA.flatMap(c => {
    const pz = c.pieza ? piezaPorId(c.pieza) : undefined, col = catalogo.colecciones.find(x => x.id === c.coleccion)
    if (!pz && !col) return []
    return [{ src: c.src, movil: c.movil, alt: c.alt, posicion: c.posicion, escritorio: c.escritorio, ...(pz ? { pieza: { id: pz.id, nombre: pz.nombre, precio: precioDesde(pz) } } : { coleccion: { id: col!.id, nombre: col!.nombre } }) }]
  })
  const sinBolsas = catalogo.piezas.filter(p => p.coleccion !== 'bolsas')
  const deseadas = [sinBolsas[0], sinBolsas[3], sinBolsas[5], sinBolsas[2], sinBolsas[7], sinBolsas[4], sinBolsas[1], sinBolsas[8]].filter(Boolean)
  return (
    <div className="-mt-10 sm:-mt-14">
      {/* Portada de campaña: fotos que se funden, titular que se revela y la pieza de cada foto */}
      <Portada textos={h} base="/tienda-muestra" diapositivas={diapositivas} />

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
