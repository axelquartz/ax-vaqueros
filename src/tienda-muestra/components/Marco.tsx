'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import brand from '@/tienda-muestra/data/brand.json'
import { catalogo, mx } from '@/tienda-muestra/lib/catalogo'
import { useCarritoMuestra } from '@/tienda-muestra/CarritoContext'

export const BotonCta = ({ className = '' }: { className?: string }) => (
  <a href={brand.cta.url} target="_blank" rel="noopener" className={`inline-flex items-center justify-center rounded-full bg-brand px-4 py-2 text-sm font-semibold text-inverse hover:opacity-90 ${className}`}>{brand.cta.texto}</a>
)

/** Barra fija arriba: siempre visible, deja claro que es una muestra. */
export function BarraMuestra() {
  return <div role="note" className="sticky top-0 z-50 bg-foreground px-3 py-1.5 text-center text-[11px] font-medium leading-snug text-inverse sm:text-xs">{brand.barra}</div>
}

export function Encabezado() {
  const { resumen } = useCarritoMuestra()
  return (
    <header className="border-b border-border">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
        <Link href="/tienda-muestra" className="whitespace-nowrap font-display text-xl font-semibold leading-none text-foreground sm:text-2xl">{brand.nombre}</Link>
        <div className="flex items-center gap-2">
          <BotonCta className="!px-3 !py-1.5 !text-xs whitespace-nowrap sm:!px-4 sm:!py-2 sm:!text-sm" />
          <Link href="/tienda-muestra/carrito" aria-label={`Carrito, ${resumen.piezas} ${resumen.piezas === 1 ? 'pieza' : 'piezas'}`} className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-border-strong px-3 py-1.5 text-xs font-medium text-foreground sm:py-2 sm:text-sm">
            Carrito{resumen.piezas > 0 && <span className="rounded-full bg-brand px-1.5 text-xs font-semibold text-inverse">{resumen.piezas}</span>}
          </Link>
        </div>
      </div>
      <nav aria-label="Colecciones" className="mx-auto flex max-w-5xl gap-2 overflow-x-auto px-4 pb-3 text-sm">
        {catalogo.colecciones.map(c => <Link key={c.id} href={`/tienda-muestra/coleccion/${c.id}`} className="shrink-0 rounded-full border border-border px-3 py-1.5 text-secondary hover:text-foreground">{c.nombre}</Link>)}
      </nav>
    </header>
  )
}

/** Atajo flotante al carrito en las pantallas de compra (en la ficha, el carrito y el pago ya hay otro botón). */
export function CarritoFlotante() {
  const ruta = usePathname()
  const { resumen } = useCarritoMuestra()
  if (resumen.piezas === 0 || /\/(pieza|carrito|pago)(\/|$)/.test(ruta)) return null
  return (
    <Link href="/tienda-muestra/carrito" className="fixed inset-x-4 bottom-4 z-40 mx-auto flex max-w-sm items-center justify-between rounded-full bg-foreground px-5 py-3 text-sm font-semibold text-inverse shadow-lg">
      <span>Ver carrito · {resumen.piezas} {resumen.piezas === 1 ? 'pieza' : 'piezas'}</span><span>{mx(resumen.subtotal)}</span>
    </Link>
  )
}

export function Pie() {
  return (
    <footer className="mt-16 border-t border-border">
      <div className="mx-auto max-w-5xl space-y-4 px-4 py-10 pb-24">
        <p className="font-display text-xl font-semibold text-foreground">{brand.nombre}</p>
        <p className="max-w-md text-sm text-secondary">{brand.descripcion}</p>
        <BotonCta />
        <p className="text-xs text-muted">Precios con todo incluido (IVA incluido). El envío, el empaque de regalo y el cupón son de ejemplo y se ven en tu carrito. Las fotos son de muestra.</p>
      </div>
    </footer>
  )
}
