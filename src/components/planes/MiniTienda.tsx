'use client'

/* eslint-disable @next/next/no-img-element */
import { cssDeEstilo, type EstiloId, type PerfilMarca } from '@/lib/estilos'
import type { Product } from '@/types/menu'

interface Props {
  /** Identificador del contenedor (para limitar el CSS del estilo a este teléfono). */
  id: string
  nombre: string
  /** Logo del negocio (data URL). Sin logo, el nombre va en letras; con `monograma`, con un círculo de marca. */
  logo?: string | null
  monograma?: string
  color: string
  estilo: EstiloId
  /** Marca leída del negocio (solo en el lado que muestra su marca de hoy). */
  perfil?: PerfilMarca | null
  categorias: string[]
  productos: Product[]
}

/**
 * Teléfono con una versión compacta de la tienda (encabezado, categorías, 4 platillos y el botón del pedido) pintada con SU propio estilo y color.
 * El CSS de cada estilo se limita al contenedor, así caben dos estilos distintos en la misma pantalla.
 */
export function MiniTienda({ id, nombre, logo, monograma, color, estilo, perfil, categorias, productos }: Props) {
  const alcance = `[data-tema="${id}"]`
  return (
    <div
      data-tema={id}
      className="mx-auto w-full max-w-[19rem] overflow-hidden rounded-[2rem] border-[6px] border-[#2b2623] shadow-xl"
      style={{ background: 'var(--bg-base)', color: 'var(--text)', fontFamily: 'var(--f-sans)' }}
    >
      <style dangerouslySetInnerHTML={{ __html: cssDeEstilo(color, estilo, alcance, perfil) }} />
      <div className="flex items-center justify-between gap-2 border-b border-border bg-surface px-3 py-2.5">
        <div className="flex min-w-0 items-center gap-2">
          {monograma && <span aria-hidden className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand text-[11px] font-bold text-inverse">{monograma}</span>}
          {logo
            ? <img src={logo} alt={nombre} className="h-8 w-auto max-w-[8rem] object-contain" />
            : <span className="truncate font-display text-lg font-bold leading-none" style={{ fontFamily: 'var(--f-display)' }}>{nombre}</span>}
        </div>
        <span className="shrink-0 rounded-full bg-brand px-2.5 py-1 text-[10px] font-bold text-inverse">Abierto</span>
      </div>
      <div className="h-1.5 bg-brand" aria-hidden />
      <div className="flex gap-1.5 overflow-hidden px-3 pt-3">
        {categorias.slice(0, 3).map((c, i) => (
          <span key={c} className={`shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-semibold ${i === 0 ? 'border-brand bg-brand text-inverse' : 'border-border bg-surface text-secondary'}`}>{c}</span>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2 p-3">
        {productos.slice(0, 4).map(p => (
          <div key={p.id} className="overflow-hidden border border-[var(--card-borde,transparent)] bg-surface shadow-[var(--card-sombra,none)]" style={{ borderRadius: 'var(--r-lg)' }}>
            {p.image ? <img src={p.image} alt="" className="aspect-[4/3] w-full object-cover" /> : <div className="aspect-[4/3] w-full bg-elevated" />}
            <div className="p-2">
              <p className="line-clamp-2 text-[11px] font-bold leading-tight" style={{ fontFamily: 'var(--f-display)' }}>{p.name}</p>
              <p className="mt-0.5 text-[11px] font-bold tabular-nums text-brand-ink">${p.price}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="px-3 pb-3">
        <div className="rounded-full bg-brand py-2 text-center text-[11px] font-bold text-inverse">Ver mi pedido</div>
      </div>
    </div>
  )
}
