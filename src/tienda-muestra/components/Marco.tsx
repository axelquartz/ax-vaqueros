'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import brand from '@/tienda-muestra/data/brand.json'
import { catalogo, mx } from '@/tienda-muestra/lib/catalogo'
import { useCarritoMuestra } from '@/tienda-muestra/CarritoContext'
import { BTN_CHICO, BTN_LINEA, ENLACE, ETIQUETA } from '@/tienda-muestra/estilos'

export const BotonCta = ({ chico = false, className = '' }: { chico?: boolean; className?: string }) => (
  <a href={brand.cta.url} target="_blank" rel="noopener" className={`${chico ? BTN_CHICO : BTN_LINEA} whitespace-nowrap ${className}`}>{brand.cta.texto}</a>
)

/** Barra fija arriba: siempre visible, deja claro que es una muestra. */
export function BarraMuestra() {
  return <div role="note" className="sticky top-0 z-50 bg-foreground px-3 py-2 text-center text-[10px] font-semibold uppercase leading-snug tracking-[0.14em] text-inverse sm:text-[11px]">{brand.barra}</div>
}

export function Encabezado() {
  const { resumen } = useCarritoMuestra()
  return (
    <header className="mx-auto max-w-[1680px] px-5 pt-6 sm:px-10 lg:px-14">
      <div className="flex items-center justify-between gap-3">
        <Link href="/tienda-muestra" className="whitespace-nowrap font-display text-[1.6rem] font-extrabold uppercase leading-none tracking-[0.16em] text-foreground sm:text-4xl">{brand.nombre}</Link>
        <div className="flex items-center gap-3 sm:gap-6">
          <BotonCta chico className="max-sm:!hidden" />
          <Link href="/tienda-muestra/carrito" aria-label={`Carrito, ${resumen.piezas} ${resumen.piezas === 1 ? 'pieza' : 'piezas'}`} className={`${ETIQUETA} whitespace-nowrap !text-foreground ${ENLACE}`}>Carrito{resumen.piezas > 0 ? ` (${resumen.piezas})` : ''}</Link>
        </div>
      </div>
      <nav aria-label="Colecciones" className="mt-6 flex gap-x-8 overflow-x-auto border-b border-border pb-4 text-[11px] font-bold uppercase tracking-[0.18em] text-secondary [scrollbar-width:none]">
        {catalogo.colecciones.map(c => <Link key={c.id} href={`/tienda-muestra/coleccion/${c.id}`} className="shrink-0 transition-colors duration-500 hover:text-foreground">{c.nombre}</Link>)}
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
    <Link href="/tienda-muestra/carrito" className="axj-rise fixed inset-x-5 bottom-5 z-40 mx-auto flex max-w-sm items-center justify-between bg-foreground px-6 py-4 text-[11px] font-bold uppercase tracking-[0.16em] text-inverse">
      <span>Ver carrito · {resumen.piezas}</span><span>{mx(resumen.subtotal)}</span>
    </Link>
  )
}

export function Pie() {
  return (
    <footer className="mt-28 border-t border-border">
      <div className="mx-auto max-w-[1680px] space-y-8 px-5 py-16 pb-28 text-center sm:px-10 lg:px-14">
        <p className="font-display text-4xl font-extrabold uppercase tracking-[0.16em] text-foreground">{brand.nombre}</p>
        <p className="mx-auto max-w-sm text-sm leading-relaxed text-secondary">{brand.descripcion}</p>
        <BotonCta />
        <p className="mx-auto max-w-md text-[11px] leading-relaxed text-muted">Precios con todo incluido (IVA incluido). Envío, empaque de regalo y cupón de ejemplo. Fotos de muestra.</p>
      </div>
    </footer>
  )
}
