'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { mx, piezaPorId, rutaFoto, variantePorId } from '@/tienda-muestra/lib/catalogo'
import { palabrasDe, useTienda } from '@/tienda-muestra/TiendaContext'
import { Buscador } from '@/tienda-muestra/components/Buscador'
import { Newsletter } from '@/tienda-muestra/components/Newsletter'
import { useFavoritos } from '@/tienda-muestra/FavoritosContext'
import { useCarritoMuestra } from '@/tienda-muestra/CarritoContext'
import { Foto } from '@/tienda-muestra/components/Foto'
import { Logo } from '@/tienda-muestra/components/Logo'
import { BTN_CHICO, BTN_LINEA, ETIQUETA } from '@/tienda-muestra/estilos'

export function BotonCta({ chico = false, className = '' }: { chico?: boolean; className?: string }) {
  const { marca } = useTienda()
  if (!marca.cta) return null
  return <a href={marca.cta.url} target="_blank" rel="noopener" className={`${chico ? BTN_CHICO : BTN_LINEA} whitespace-nowrap ${className}`}>{marca.cta.texto}</a>
}

/** Logo en imagen de la tienda de un prospecto, con su nombre (el logo ya viene recortado y con transparencia). */
function LogoImagen({ url, nombre, grande = false, claro = false, soloImagen = false }: { url: string; nombre: string; grande?: boolean; claro?: boolean; soloImagen?: boolean }) {
  return (
    <span className={`inline-flex items-center ${grande ? 'flex-col gap-4' : 'gap-3'}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {claro ? <span className="inline-block bg-background p-2"><img src={url} alt="" className={grande ? 'h-16 w-auto max-w-[12rem] object-contain' : 'h-9 w-auto max-w-[8rem] object-contain'} /></span> : <img src={url} alt="" className={grande ? 'h-16 w-auto max-w-[12rem] object-contain' : 'h-9 w-auto max-w-[8rem] object-contain sm:h-10'} />}
      {!soloImagen && <span title={nombre} className={`font-display font-semibold uppercase leading-none ${claro ? 'text-inverse' : 'text-foreground'} ${grande ? 'text-2xl tracking-[0.3em]' : 'min-w-0 max-w-[5rem] truncate text-[0.95rem] tracking-[0.2em] sm:max-w-[26rem] sm:text-[1.1rem]'}`}>{nombre}</span>}
    </span>
  )
}

/** Barra fija arriba: siempre visible, deja claro que es una muestra. */
export function BarraMuestra() {
  const { marca } = useTienda()
  return <div role="note" className="axj-oscuro sticky top-0 z-50 bg-foreground px-3 py-2 text-center text-[11px] font-semibold uppercase leading-snug tracking-[0.12em] text-inverse sm:text-xs">{marca.barra}</div>
}

const IconoCorazon = () => <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinejoin="round"><path d="M12 20.5s-7.5-4.6-9.2-9.3C1.6 7.9 3.6 5 6.6 5c2 0 3.7 1.1 5.4 3.2C13.7 6.1 15.4 5 17.4 5c3 0 5 2.9 3.8 6.2-1.7 4.7-9.2 9.3-9.2 9.3Z" /></svg>
const IconoCuenta = () => <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8.5" r="3.6" /><path d="M4.5 20c.9-3.6 3.8-5.6 7.5-5.6s6.6 2 7.5 5.6" /></svg>
const IconoBolsa = () => <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinejoin="round"><path d="M5 8h14l-1 12H6zM9 8V6.5a3 3 0 0 1 6 0V8" /></svg>

export function Encabezado() {
  const { resumen } = useCarritoMuestra()
  const { cuenta } = useFavoritos()
  const { marca, catalogo, base } = useTienda()
  const palabras = palabrasDe(marca.unidad)
  const n = resumen.piezas
  const icono = `${ETIQUETA} relative inline-flex min-h-[44px] min-w-[40px] items-center justify-center gap-2 whitespace-nowrap !text-foreground transition-opacity hover:opacity-60 sm:min-w-[44px]`
  return (
    <header className="mx-auto max-w-[1680px] px-5 pt-3 sm:px-10 sm:pt-5 lg:px-14">
      <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 sm:gap-4">
        <div className="flex items-center gap-1 sm:gap-5"><Buscador /><BotonCta chico className="max-lg:!hidden" /></div>
        <Link href={base} aria-label={`${marca.nombre}, inicio`} className="min-w-0 whitespace-nowrap py-2">{marca.logoUrl ? <LogoImagen url={marca.logoUrl} nombre={marca.nombre} soloImagen={marca.logoSoloImagen} /> : <Logo />}</Link>
        <div className="flex items-center justify-end sm:gap-3">
          {marca.cuenta && <Link href={`${base}/cuenta`} aria-label="Mi cuenta (de muestra)" className={icono}><IconoCuenta /><span className="hidden xl:inline">Mi cuenta</span></Link>}
          <Link href={`${base}/favoritos`} aria-label={`Favoritos, ${cuenta} guardad${cuenta === 1 ? 'o' : 'os'}`} className={icono}>
            <IconoCorazon /><span className="hidden lg:inline">Favoritos</span>{cuenta > 0 && <span className="absolute right-0 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-foreground px-1 text-[9px] font-bold text-inverse lg:static lg:h-auto lg:min-w-0 lg:bg-transparent lg:px-0 lg:text-xs lg:text-foreground">{cuenta}</span>}
          </Link>
          <Link href={`${base}/carrito`} aria-label={`Carrito, ${n} ${n === 1 ? palabras.uno : palabras.otros}`} className={icono}>
            <IconoBolsa /><span className="hidden lg:inline">Carrito</span>{n > 0 && <span key={n} className="axj-bump absolute right-0 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-foreground px-1 text-[9px] font-bold text-inverse lg:static lg:h-auto lg:min-w-0 lg:bg-transparent lg:px-0 lg:text-xs lg:text-foreground">{n}</span>}
          </Link>
        </div>
      </div>
      <nav aria-label="Colecciones" className="mt-3 flex justify-center gap-x-5 overflow-x-auto border-y border-border text-xs font-bold uppercase tracking-[0.12em] text-secondary [scrollbar-width:none] sm:gap-x-12 sm:tracking-[0.18em]">
        {catalogo.colecciones.map(c => <Link key={c.id} href={`${base}/coleccion/${c.id}`} className="inline-flex min-h-[48px] shrink-0 items-center transition-colors duration-300 hover:text-foreground">{c.nombre}</Link>)}
      </nav>
      <div className="pt-3 lg:hidden"><BotonCta chico className="w-full" /></div>
    </header>
  )
}

/** Atajo flotante al carrito en las pantallas de compra (en la ficha, el carrito y el pago ya hay otro botón). */
export function CarritoFlotante() {
  const ruta = usePathname()
  const { resumen } = useCarritoMuestra()
  const { base } = useTienda()
  if (resumen.piezas === 0 || /\/(pieza|carrito|pago)(\/|$)/.test(ruta)) return null
  return (
    <Link href={`${base}/carrito`} className="axj-rise axj-oscuro fixed inset-x-5 bottom-5 z-40 mx-auto flex min-h-[48px] max-w-sm items-center justify-between bg-foreground px-6 py-4 text-xs font-bold uppercase tracking-[0.14em] text-inverse transition-opacity hover:opacity-90">
      <span>Ver carrito · {resumen.piezas}</span><span>{mx(resumen.subtotal)}</span>
    </Link>
  )
}

/** Aviso visible al agregar una pieza: dice qué entró y ofrece ir al carrito o seguir viendo. Se cierra solo a los 6 s. */
export function AvisoAgregado() {
  const { ultimo } = useCarritoMuestra()
  return ultimo ? <AvisoUno key={ultimo.id} piezaId={ultimo.piezaId} varianteId={ultimo.varianteId} agregadas={ultimo.agregadas} /> : null
}

function AvisoUno({ piezaId, varianteId, agregadas }: { piezaId: string; varianteId: string; agregadas: number }) {
  const [visible, setVisible] = useState(true)
  const ruta = usePathname()
  const { catalogo, base, marca } = useTienda()
  const palabras = palabrasDe(marca.unidad)
  // El temporizador vive en el propio aviso (se remonta con cada pieza nueva): se cierra a los 6 s o con la tecla Escape.
  useEffect(() => {
    const t = window.setTimeout(() => setVisible(false), 6000)
    const tecla = (e: KeyboardEvent) => { if (e.key === 'Escape') setVisible(false) }
    document.addEventListener('keydown', tecla)
    return () => { window.clearTimeout(t); document.removeEventListener('keydown', tecla) }
  }, [])
  const p = piezaPorId(piezaId, catalogo), v = p && variantePorId(p, varianteId)
  if (!visible || !p || !v || /\/(carrito|pago)(\/|$)/.test(ruta)) return null
  const entro = agregadas > 0
  return (
    <div role="status" aria-live="polite" className={`axj-pop fixed inset-x-4 z-50 sm:inset-x-auto sm:right-6 sm:w-[26rem] ${/\/pieza\//.test(ruta) ? 'bottom-24' : 'bottom-24 sm:bottom-6'}`}>
      <div className="flex items-center gap-4 border border-foreground bg-background p-3 shadow-lg">
        <Foto src={rutaFoto(p, 'producto')} alt={p.fotos.producto} chica className="aspect-[3/4] w-14 shrink-0" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-foreground">{entro ? (agregadas === 1 ? `Agregaste 1 ${palabras.uno}` : `Agregaste ${agregadas} ${palabras.otros}`) : 'Ya tienes todas las existencias'}</p>
          <p className="truncate text-xs text-secondary">{p.nombre} · {v.etiqueta}</p>
          <Link href={`${base}/carrito`} className={`${BTN_CHICO} mt-2 w-full`}>Ver carrito</Link>
        </div>
        <button type="button" onClick={() => setVisible(false)} aria-label="Cerrar aviso" className="flex h-11 w-11 shrink-0 items-center justify-center self-start text-xl text-secondary transition-colors hover:text-foreground">×</button>
      </div>
    </div>
  )
}

export function Pie() {
  const { marca, catalogo, base } = useTienda()
  const link = 'inline-flex min-h-[44px] items-center text-sm text-inverse/80 transition-colors hover:text-inverse'
  return (
    <footer className="axj-oscuro mt-20 bg-foreground text-inverse sm:mt-28">
      <div className="mx-auto max-w-[1680px] px-5 pb-28 pt-16 sm:px-10 sm:pt-24 lg:px-14">
        <div className="grid gap-16 lg:grid-cols-[1.35fr_1fr_1fr_1fr] lg:gap-14">
          <Newsletter />
          <nav aria-label="La tienda">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-inverse/55">La tienda</h2>
            <ul className="mt-4">
              {catalogo.colecciones.map(c => <li key={c.id}><Link href={`${base}/coleccion/${c.id}`} className={link}>{c.nombre}</Link></li>)}
              <li><Link href={`${base}/favoritos`} className={link}>Favoritos</Link></li>
              {marca.cuenta && <li><Link href={`${base}/cuenta`} className={link}>Mi cuenta</Link></li>}
              <li><Link href={`${base}/buscar`} className={link}>Buscar</Link></li>
            </ul>
          </nav>
          {marca.beneficios?.length ? (
            <div>
              <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-inverse/55">Compra con confianza</h2>
              <ul className="mt-4">{marca.beneficios.map(b => <li key={b.titulo} className="flex min-h-[44px] items-center text-sm text-inverse/80">{b.titulo}</li>)}</ul>
            </div>
          ) : <div className="hidden lg:block" />}
          <div className="flex flex-col items-start gap-6">
            {marca.logoUrl ? <LogoImagen url={marca.logoUrl} nombre={marca.nombre} grande claro soloImagen={marca.logoSoloImagen} /> : <Logo claro grande />}
            <p className="max-w-xs text-sm leading-relaxed text-inverse/70">{marca.descripcion}</p>
            <BotonCta className="!border-inverse !text-inverse hover:!bg-inverse hover:!text-foreground" />
          </div>
        </div>
        <p className="mt-16 border-t border-inverse/20 pt-6 text-xs leading-relaxed text-inverse/55">{marca.pieNota}</p>
      </div>
    </footer>
  )
}
