'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import brand from '@/tienda-muestra/data/brand.json'
import { catalogo, mx, piezaPorId, rutaFoto, variantePorId } from '@/tienda-muestra/lib/catalogo'
import { useCarritoMuestra } from '@/tienda-muestra/CarritoContext'
import { Foto } from '@/tienda-muestra/components/Foto'
import { Logo } from '@/tienda-muestra/components/Logo'
import { BTN_CHICO, BTN_LINEA, ENLACE, ETIQUETA } from '@/tienda-muestra/estilos'

export const BotonCta = ({ chico = false, className = '' }: { chico?: boolean; className?: string }) => (
  <a href={brand.cta.url} target="_blank" rel="noopener" className={`${chico ? BTN_CHICO : BTN_LINEA} whitespace-nowrap ${className}`}>{brand.cta.texto}</a>
)

/** Barra fija arriba: siempre visible, deja claro que es una muestra. */
export function BarraMuestra() {
  return <div role="note" className="axj-oscuro sticky top-0 z-50 bg-foreground px-3 py-2 text-center text-[11px] font-semibold uppercase leading-snug tracking-[0.12em] text-inverse sm:text-xs">{brand.barra}</div>
}

export function Encabezado() {
  const { resumen } = useCarritoMuestra()
  const n = resumen.piezas
  return (
    <header className="mx-auto max-w-[1680px] px-5 pt-6 sm:px-10 lg:px-14">
      <div className="flex items-center justify-between gap-3">
        <Link href="/tienda-muestra" aria-label={`${brand.nombre}, inicio`} className="whitespace-nowrap py-2"><Logo /></Link>
        <div className="flex items-center gap-3 sm:gap-6">
          <BotonCta chico className="max-sm:!hidden" />
          <Link href="/tienda-muestra/carrito" aria-label={`Carrito, ${n} ${n === 1 ? 'pieza' : 'piezas'}`} className={`${ETIQUETA} inline-flex min-h-[44px] items-center whitespace-nowrap !text-foreground ${ENLACE}`}>
            Carrito{n > 0 && <span key={n} className="axj-bump ml-1 inline-block">({n})</span>}
          </Link>
        </div>
      </div>
      <nav aria-label="Colecciones" className="mt-3 flex gap-x-8 overflow-x-auto border-b border-border text-xs font-bold uppercase tracking-[0.16em] text-secondary [scrollbar-width:none]">
        {catalogo.colecciones.map(c => <Link key={c.id} href={`/tienda-muestra/coleccion/${c.id}`} className="inline-flex min-h-[44px] shrink-0 items-center transition-colors duration-300 hover:text-foreground">{c.nombre}</Link>)}
      </nav>
      <div className="pt-4 sm:hidden"><BotonCta chico className="w-full" /></div>
    </header>
  )
}

/** Atajo flotante al carrito en las pantallas de compra (en la ficha, el carrito y el pago ya hay otro botón). */
export function CarritoFlotante() {
  const ruta = usePathname()
  const { resumen } = useCarritoMuestra()
  if (resumen.piezas === 0 || /\/(pieza|carrito|pago)(\/|$)/.test(ruta)) return null
  return (
    <Link href="/tienda-muestra/carrito" className="axj-rise axj-oscuro fixed inset-x-5 bottom-5 z-40 mx-auto flex min-h-[48px] max-w-sm items-center justify-between bg-foreground px-6 py-4 text-xs font-bold uppercase tracking-[0.14em] text-inverse transition-opacity hover:opacity-90">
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
  // El temporizador vive en el propio aviso (se remonta con cada pieza nueva): se cierra a los 6 s o con la tecla Escape.
  useEffect(() => {
    const t = window.setTimeout(() => setVisible(false), 6000)
    const tecla = (e: KeyboardEvent) => { if (e.key === 'Escape') setVisible(false) }
    document.addEventListener('keydown', tecla)
    return () => { window.clearTimeout(t); document.removeEventListener('keydown', tecla) }
  }, [])
  const p = piezaPorId(piezaId), v = p && variantePorId(p, varianteId)
  if (!visible || !p || !v || /\/(carrito|pago)(\/|$)/.test(ruta)) return null
  const entro = agregadas > 0
  return (
    <div role="status" aria-live="polite" className={`axj-pop fixed inset-x-4 z-50 sm:inset-x-auto sm:right-6 sm:w-[26rem] ${/\/pieza\//.test(ruta) ? 'bottom-24' : 'bottom-24 sm:bottom-6'}`}>
      <div className="flex items-center gap-4 border border-foreground bg-background p-3 shadow-lg">
        <Foto src={rutaFoto(p, 'producto')} alt={p.fotos.producto} chica className="aspect-[3/4] w-14 shrink-0" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-foreground">{entro ? (agregadas === 1 ? 'Agregaste 1 pieza' : `Agregaste ${agregadas} piezas`) : 'Ya tienes todas las existencias'}</p>
          <p className="truncate text-xs text-secondary">{p.nombre} · {v.etiqueta}</p>
          <Link href="/tienda-muestra/carrito" className={`${BTN_CHICO} mt-2 w-full`}>Ver carrito</Link>
        </div>
        <button type="button" onClick={() => setVisible(false)} aria-label="Cerrar aviso" className="flex h-11 w-11 shrink-0 items-center justify-center self-start text-xl text-secondary transition-colors hover:text-foreground">×</button>
      </div>
    </div>
  )
}

export function Pie() {
  return (
    <footer className="mt-28 border-t border-border">
      <div className="mx-auto max-w-[1680px] space-y-8 px-5 py-16 pb-28 text-center sm:px-10 lg:px-14">
        <Logo grande />
        <p className="mx-auto max-w-sm text-sm leading-relaxed text-secondary">{brand.descripcion}</p>
        <BotonCta />
        <p className="mx-auto max-w-md text-xs leading-relaxed text-secondary">Precios con todo incluido (IVA incluido). Envío, empaque de regalo y cupón de ejemplo. Fotos de muestra.</p>
      </div>
    </footer>
  )
}
