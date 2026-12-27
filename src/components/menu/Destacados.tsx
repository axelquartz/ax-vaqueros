'use client'

/* eslint-disable @next/next/no-img-element */
import { useMemo } from 'react'
import { useCatalogo } from '@/hooks/useCatalogo'
import { useDemo } from '@/lib/demoCliente'
import { combos, destacados } from '@/lib/destacados'
import type { Product } from '@/types/menu'

/** Destacados y combinaciones del demo de un prospecto, con su carta real (ver lib/destacados.ts). Solo en la vista "Todos". */
export function Destacados({ onSelect, paused }: { onSelect: (p: Product) => void; paused?: boolean }) {
  const demo = useDemo()
  const menu = useCatalogo()
  const { dest, comb } = useMemo(() => (demo?.menu ? { dest: destacados(menu), comb: combos(menu) } : { dest: [], comb: [] }), [demo, menu])
  if (!dest.length && !comb.length) return null
  const abrir = (p: Product) => { if (!paused) onSelect(p) }
  return (
    <div className="mx-auto w-full max-w-[90vw] px-3 pt-4">
      {dest.length > 0 && (
        <section aria-label="Destacados">
          <h2 className="mb-2 font-display text-lg font-bold text-foreground">Destacados</h2>
          <div className="no-scrollbar -mx-3 flex gap-3 overflow-x-auto px-3 pb-1">
            {dest.map(p => (
              <button key={p.id} type="button" onClick={() => abrir(p)} className="w-40 shrink-0 overflow-hidden rounded-2xl border border-[var(--card-borde,transparent)] bg-surface text-left shadow-[var(--card-sombra,none)]">
                {p.image ? <img src={p.image} alt={p.name} className="aspect-[4/3] w-full object-cover" /> : <div className="aspect-[4/3] w-full bg-elevated" />}
                <div className="p-2.5">
                  <p className="line-clamp-2 font-display text-base font-bold leading-tight text-foreground">{p.name}</p>
                  <p className="mt-1 font-display text-base font-bold text-brand-ink tabular">${p.price}</p>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}
      {comb.length > 0 && (
        <section aria-label="Combinaciones" className="mt-4">
          <h2 className="font-display text-lg font-bold text-foreground">Para armar tu pedido</h2>
          <p className="mb-2 text-xs text-muted">Platillos de la carta; el total es la suma de sus precios.</p>
          <ul className="flex flex-col gap-2">
            {comb.map(c => (
              <li key={`${c.principal.id}-${c.extra.id}`}>
                <button type="button" onClick={() => abrir(c.principal)} className="flex w-full items-center justify-between gap-3 rounded-xl border border-[var(--card-borde,var(--border))] bg-surface px-3 py-2.5 text-left shadow-[var(--card-sombra,none)]">
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-foreground">{c.principal.name}</span>
                    <span className="block truncate text-xs text-muted">+ {c.extra.name}</span>
                  </span>
                  <span className="shrink-0 font-display text-lg font-bold text-brand-ink tabular">${c.total}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
