'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { PiezaCard } from '@/tienda-muestra/components/PiezaCard'
import { useFavoritos } from '@/tienda-muestra/FavoritosContext'
import { buscarPiezas } from '@/tienda-muestra/lib/buscar'
import { palabrasDe, useTienda } from '@/tienda-muestra/TiendaContext'
import { BTN_PRIMARIO, CAMPO, ENLACE, ETIQUETA, TITULO } from '@/tienda-muestra/estilos'

/** Página de resultados de búsqueda (/buscar?q=…): el campo para afinar y la cuadrícula de piezas. Va dentro de un <Suspense> (lee la dirección). */
export function BuscarVista() {
  const { catalogo, base, marca } = useTienda()
  const q = (useSearchParams().get('q') ?? '').slice(0, 80)
  const palabras = palabrasDe(marca.unidad)
  const resultados = buscarPiezas(catalogo, q)
  return (
    <div>
      <header className="axj-rise text-center">
        <nav aria-label="Ruta" className={ETIQUETA}><Link href={base} className={`${ENLACE} inline-flex min-h-[44px] items-center`}>Inicio</Link></nav>
        <h1 className={`${TITULO} mt-6 text-5xl sm:text-7xl`}>Buscar</h1>
        <form role="search" action={`${base}/buscar`} method="get" className="mx-auto mt-8 flex max-w-xl items-end gap-4">
          <div className="flex-1 text-left"><label htmlFor="buscar-q" className="sr-only">Buscar {palabras.otros}</label>
            <input id="buscar-q" name="q" type="search" defaultValue={q} key={q} placeholder="Nombre, material o colección" className={CAMPO} /></div>
          <button className={`${BTN_PRIMARIO} !px-6`}>Buscar</button>
        </form>
        <p role="status" className="mt-6 text-sm text-secondary">
          {!q.trim() ? 'Escribe lo que buscas.' : resultados.length ? `${resultados.length} ${resultados.length === 1 ? 'resultado' : 'resultados'} para “${q.trim()}”` : `Sin resultados para “${q.trim()}”. Prueba con otra palabra, como un material o una colección.`}
        </p>
      </header>
      {resultados.length > 0 && <div className="mt-14 grid grid-cols-2 gap-x-5 gap-y-12 lg:grid-cols-3 xl:grid-cols-4 xl:gap-x-8">{resultados.map((p, i) => <PiezaCard key={p.id} pieza={p} retraso={Math.min(i, 8) * 70} />)}</div>}
      {!resultados.length && (
        <div className="mt-12 flex flex-wrap justify-center gap-3">
          {catalogo.colecciones.map(c => <Link key={c.id} href={`${base}/coleccion/${c.id}`} className="inline-flex min-h-[44px] items-center border border-foreground px-5 text-xs font-bold uppercase tracking-[0.16em] text-foreground transition-colors hover:bg-foreground hover:text-inverse">{c.nombre}</Link>)}
        </div>
      )}
    </div>
  )
}

/** Página de favoritos: las piezas que guardaste con el corazón (se quedan en este navegador). */
export function FavoritosVista() {
  const { catalogo, base, marca } = useTienda()
  const { ids } = useFavoritos()
  const palabras = palabrasDe(marca.unidad)
  const piezas = ids.map(id => catalogo.piezas.find(p => p.id === id)).filter((p): p is NonNullable<typeof p> => !!p)
  return (
    <div>
      <header className="axj-rise text-center">
        <nav aria-label="Ruta" className={ETIQUETA}><Link href={base} className={`${ENLACE} inline-flex min-h-[44px] items-center`}>Inicio</Link></nav>
        <h1 className={`${TITULO} mt-6 text-5xl sm:text-7xl`}>Tus favoritos</h1>
        <p role="status" className="mt-6 text-sm text-secondary">{piezas.length ? `${piezas.length} ${piezas.length === 1 ? palabras.uno : palabras.otros} guardad${piezas.length === 1 ? (palabras.uno === 'pieza' ? 'a' : 'o') : (palabras.uno === 'pieza' ? 'as' : 'os')} en este navegador.` : 'Aún no has guardado nada.'}</p>
      </header>
      {piezas.length > 0 ? (
        <div className="mt-14 grid grid-cols-2 gap-x-5 gap-y-12 lg:grid-cols-3 xl:grid-cols-4 xl:gap-x-8">{piezas.map((p, i) => <PiezaCard key={p.id} pieza={p} retraso={Math.min(i, 8) * 70} />)}</div>
      ) : (
        <div className="mx-auto mt-10 max-w-md text-center">
          <p className="text-sm leading-relaxed text-secondary">Toca el corazón de cualquier {palabras.uno} para guardarl{palabras.uno === 'pieza' ? 'a' : 'o'} aquí y volver a ella después.</p>
          <Link href={base} className={`${BTN_PRIMARIO} mt-8`}>Ver {palabras.los} {palabras.otros}</Link>
        </div>
      )}
    </div>
  )
}
