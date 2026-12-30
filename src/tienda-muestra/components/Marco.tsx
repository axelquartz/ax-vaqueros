'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { mx, piezaPorId, rutaFoto, variantePorId } from '@/tienda-muestra/lib/catalogo'
import { palabrasDe, useTienda } from '@/tienda-muestra/TiendaContext'
import { useCarritoMuestra } from '@/tienda-muestra/CarritoContext'
import { Foto } from '@/tienda-muestra/components/Foto'
import { Logo } from '@/tienda-muestra/components/Logo'
import { BTN_CHICO, BTN_LINEA, ENLACE, ETIQUETA } from '@/tienda-muestra/estilos'

export function BotonCta({ chico = false, className = '' }: { chico?: boolean; className?: string }) {
  const { marca } = useTienda()
  if (!marca.cta) return null
  return <a href={marca.cta.url} target="_blank" rel="noopener" className={`${chico ? BTN_CHICO : BTN_LINEA} whitespace-nowrap ${className}`}>{marca.cta.texto}</a>
}

/** Logo en imagen de la tienda de un prospecto, con su nombre (el logo ya viene recortado y con transparencia). */
function LogoImagen({ url, nombre, grande = false }: { url: string; nombre: string; grande?: boolean }) {
  return (
    <span className={`inline-flex items-center ${grande ? 'flex-col gap-4' : 'gap-3'}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={url} alt="" className={grande ? 'h-16 w-auto max-w-[12rem] object-contain' : 'h-9 w-auto max-w-[8rem] object-contain sm:h-10'} />
      <span className={`font-display font-semibold uppercase leading-none text-foreground ${grande ? 'text-2xl tracking-[0.3em]' : 'text-[0.95rem] tracking-[0.2em] sm:text-[1.1rem]'}`}>{nombre}</span>
    </span>
  )
}

/** Barra fija arriba: siempre visible, deja claro que es una muestra. */
export function BarraMuestra() {
  const { marca } = useTienda()
  return <div role="note" className="axj-oscuro sticky top-0 z-50 bg-foreground px-3 py-2 text-center text-[11px] font-semibold uppercase leading-snug tracking-[0.12em] text-inverse sm:text-xs">{marca.barra}</div>
}

export function Encabezado() {
  const { resumen } = useCarritoMuestra()
  const { marca, catalogo, base } = useTienda()
  const palabras = palabrasDe(marca.unidad)
  const n = resumen.piezas
  return (
    <header className="mx-auto max-w-[1680px] px-5 pt-6 sm:px-10 lg:px-14">
      <div className="flex items-center justify-between gap-3">
        <Link href={base} aria-label={`${marca.nombre}, inicio`} className="whitespace-nowrap py-2">{marca.logoUrl ? <LogoImagen url={marca.logoUrl} nombre={marca.nombre} /> : <Logo />}</Link>
        <div className="flex items-center gap-3 sm:gap-6">
          <BotonCta chico className="max-sm:!hidden" />
          <Link href={`${base}/carrito`} aria-label={`Carrito, ${n} ${n === 1 ? palabras.uno : palabras.otros}`} className={`${ETIQUETA} inline-flex min-h-[44px] items-center whitespace-nowrap !text-foreground ${ENLACE}`}>
            Carrito{n > 0 && <span key={n} className="axj-bump ml-1 inline-block">({n})</span>}
          </Link>
        </div>
      </div>
      <nav aria-label="Colecciones" className="mt-3 flex gap-x-8 overflow-x-auto border-b border-border text-xs font-bold uppercase tracking-[0.16em] text-secondary [scrollbar-width:none]">
        {catalogo.colecciones.map(c => <Link key={c.id} href={`${base}/coleccion/${c.id}`} className="inline-flex min-h-[44px] shrink-0 items-center transition-colors duration-300 hover:text-foreground">{c.nombre}</Link>)}
      </nav>
      <div className="pt-4 sm:hidden"><BotonCta chico className="w-full" /></div>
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
  const { marca } = useTienda()
  return (
    <footer className="mt-28 border-t border-border">
      <div className="mx-auto max-w-[1680px] space-y-8 px-5 py-16 pb-28 text-center sm:px-10 lg:px-14">
        {marca.logoUrl ? <LogoImagen url={marca.logoUrl} nombre={marca.nombre} grande /> : <Logo grande />}
        <p className="mx-auto max-w-sm text-sm leading-relaxed text-secondary">{marca.descripcion}</p>
        <BotonCta />
        <p className="mx-auto max-w-md text-xs leading-relaxed text-secondary">{marca.pieNota}</p>
      </div>
    </footer>
  )
}
