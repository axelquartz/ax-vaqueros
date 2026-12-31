'use client'

import { useCatalogo } from '@/hooks/useCatalogo'
import { useDemo } from '@/lib/demoCliente'
import type { Product } from '@/types/menu'
import { SampleTag } from './SampleTag'
import { EtiquetaEjemplo } from './AvisoDeEjemplo'

interface ProductCardProps {
  product: Product
  onSelect: (product: Product) => void
  /** Pedidos en pausa: se ve el menú pero no se puede agregar */
  paused?: boolean
}

export function ProductCard({ product, onSelect, paused = false }: ProductCardProps) {
  const menuData = useCatalogo()
  const demo = useDemo()
  if (demo?.estilo) return <TarjetaDemo product={product} onSelect={onSelect} paused={paused} emoji={menuData.categories.find(c => c.id === product.categoryId)?.emoji} />
  return (
    <div
      className={[
        'flex flex-col rounded-2xl overflow-hidden bg-surface border border-[var(--card-borde,transparent)] shadow-[var(--card-sombra,none)]',
        paused ? 'opacity-60' : 'cursor-pointer transition-transform duration-200 ease-out active:scale-[0.98]',
      ].join(' ')}
      aria-disabled={paused || undefined}
      onClick={paused ? undefined : () => onSelect(product)}
    >
      {/* Imagen */}
      <div className="relative w-full">
        {product.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.image}
            alt={product.name}
            className={[
              'w-full aspect-[4/3] object-cover',
              product.imagePosition === 'top' ? 'object-top' : product.imagePosition === 'bottom' ? 'object-bottom' : 'object-center',
            ].join(' ')}
          />
        ) : (
          <div className="w-full aspect-[4/3] bg-elevated flex items-center justify-center">
            <span className="text-4xl opacity-20">{menuData.categories.find(c => c.id === product.categoryId)?.emoji ?? '🍽️'}</span>
          </div>
        )}

        <SampleTag src={product.image} />

        {/* Badge destacado */}
        {product.featured && (
          <span className="absolute top-2 left-2 bg-brand text-inverse text-xs font-semibold px-2 py-0.5 rounded-full leading-none">
            Popular
          </span>
        )}

        {/* Botón + */}
        {!paused && (
          <span className="absolute bottom-2.5 right-2.5 w-9 h-9 rounded-full bg-foreground text-background flex items-center justify-center text-xl font-light shadow-lg">
            +
          </span>
        )}
      </div>

      {/* Info */}
      <div className="px-3 pt-3 pb-3 flex flex-col gap-1">
        <h3 className="font-display text-xl font-bold leading-[1.05] text-foreground line-clamp-2">{product.name}</h3>
        {product.description && (
          <p className="text-muted text-xs leading-relaxed line-clamp-2">{product.description}</p>
        )}
        <p className="font-display text-xl font-bold leading-none text-brand-ink tabular mt-1.5">${product.price}<EtiquetaEjemplo /></p>
      </div>
    </div>
  )
}

/** La tarjeta en los demos de prospecto: foto limpia, nombre en la letra del estilo, filete fino y precio; sin cajas pesadas ni botón sobre la foto. */
function TarjetaDemo({ product, onSelect, paused, emoji }: ProductCardProps & { emoji?: string }) {
  return (
    <div
      className={`group flex flex-col ${paused ? 'opacity-60' : 'cursor-pointer'}`}
      aria-disabled={paused || undefined}
      onClick={paused ? undefined : () => onSelect(product)}
    >
      <div className="relative w-full overflow-hidden rounded-[var(--radius-lg)] bg-elevated">
        {product.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.image}
            alt={product.name}
            className={[
              'aspect-[5/4] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]',
              product.imagePosition === 'top' ? 'object-top' : product.imagePosition === 'bottom' ? 'object-bottom' : 'object-center',
            ].join(' ')}
          />
        ) : (
          <div className="flex aspect-[5/4] w-full items-center justify-center"><span className="text-4xl opacity-20">{emoji ?? '🍽️'}</span></div>
        )}
        <SampleTag src={product.image} />
        {product.featured && (
          <span className="absolute left-2.5 top-2.5 bg-background/90 px-2.5 py-1.5 text-[10px] font-bold uppercase leading-none tracking-[0.18em] text-foreground backdrop-blur-sm" style={{ borderRadius: 'var(--radius-sm)' }}>Popular</span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 pt-3.5">
        <h3 className="font-display text-xl font-semibold leading-[1.1] text-foreground sm:text-2xl line-clamp-2">{product.name}</h3>
        {product.description && <p className="line-clamp-2 text-sm leading-relaxed text-secondary">{product.description}</p>}
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-border pt-3">
          <p className="flex min-w-0 flex-wrap items-center gap-y-1.5 font-display text-xl font-semibold leading-none text-brand-ink tabular">${product.price}<EtiquetaEjemplo /></p>
          {!paused && (
            <span className="inline-flex shrink-0 items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-foreground">
              <span className="hidden sm:inline">Agregar</span>
              <span aria-hidden className="flex h-7 w-7 items-center justify-center rounded-full border border-border-strong text-base font-light leading-none transition-colors group-hover:border-[var(--brand)] group-hover:bg-[var(--brand)] group-hover:text-[var(--text-inverse,#14100D)]">+</span>
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
