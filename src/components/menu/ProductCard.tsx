'use client'

import { useCatalogo } from '@/hooks/useCatalogo'
import type { Product } from '@/types/menu'
import { SampleTag } from './SampleTag'
import { EtiquetaEjemplo } from './AvisoDeEjemplo'

interface ProductCardProps {
  product: Product
  onSelect: (product: Product) => void
  /** Pedidos en pausa: se ve el menú pero no se puede agregar */
  paused?: boolean
}

/**
 * Un platillo en la carta, como en un restaurante de autor: miniatura chica, nombre con línea punteada hasta el precio y la descripción debajo.
 * (Se llama ProductCard por compatibilidad; ya no es una tarjeta con foto grande.)
 */
export function ProductCard({ product, onSelect, paused = false }: ProductCardProps) {
  const menuData = useCatalogo()
  const emoji = menuData.categories.find(c => c.id === product.categoryId)?.emoji
  return (
    <div
      className={`group revela -mx-3 flex outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)] gap-4 rounded-[var(--radius-lg)] px-3 py-2.5 transition-colors duration-300 sm:gap-5 ${paused ? 'opacity-60' : 'cursor-pointer hover:bg-[color-mix(in_srgb,var(--brand)_7%,transparent)]'}`}
      aria-disabled={paused || undefined}
      role="button"
      tabIndex={paused ? -1 : 0}
      aria-label={`${product.name}, $${product.price}`}
      onClick={paused ? undefined : () => onSelect(product)}
      onKeyDown={paused ? undefined : e => { if ((e.key === 'Enter' || e.key === ' ') && e.target === e.currentTarget) { e.preventDefault(); onSelect(product) } }}
    >
      <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-[var(--radius-sm)] bg-elevated sm:h-28 sm:w-28">
        {product.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.image}
            alt=""
            loading="lazy"
            decoding="async"
            className={[
              'foto-suave h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.08]',
              product.imagePosition === 'top' ? 'object-top' : product.imagePosition === 'bottom' ? 'object-bottom' : 'object-center',
            ].join(' ')}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center"><span className="text-3xl opacity-20">{emoji ?? '🍽️'}</span></div>
        )}
        <SampleTag src={product.image} className="!bottom-1 !left-1 !px-1 !text-[8px]" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col justify-center gap-1.5">
        <div className="flex items-baseline gap-3">
          <h3 className="font-display text-xl font-semibold leading-tight text-foreground sm:text-[1.4rem]">{product.name}</h3>
          <span aria-hidden className="mb-1 hidden min-w-6 flex-1 border-b border-dotted border-border-strong sm:block" />
          <p className="precio ml-auto shrink-0 font-display text-xl font-semibold leading-none text-brand-ink tabular sm:ml-0">${product.price}</p>
        </div>
        {product.description && <p className="line-clamp-2 text-sm leading-relaxed text-secondary">{product.description}</p>}
        <div className="flex items-center gap-3 pt-0.5">
          {product.featured && <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-ink">Popular</span>}
          <EtiquetaEjemplo />
          {!paused && (
            <span className="ml-auto inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-foreground">
              <span className="hidden sm:inline">Agregar</span>
              <span aria-hidden className="flex h-7 w-7 items-center justify-center rounded-full border border-border-strong text-base font-light leading-none transition-colors group-hover:border-[var(--brand)] group-hover:bg-[var(--brand)] group-hover:text-[var(--text-inverse,#14100D)]">+</span>
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
