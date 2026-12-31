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
    <div className="px-4"><div className="mx-auto w-full max-w-[min(90vw,1200px)] pt-10 sm:pt-14">
      {dest.length > 0 && (
        <section aria-label="Destacados">
          <Titulo eyebrow="Lo que más se pide" titulo="Destacados" />
          <div className="no-scrollbar flex gap-5 overflow-x-auto pb-1">
            {dest.map(p => (
              <button key={p.id} type="button" onClick={() => abrir(p)} className="group w-44 shrink-0 text-left sm:w-52">
                <span className="block overflow-hidden rounded-[var(--radius-lg)] bg-elevated">
                  {p.image ? <img src={p.image} alt={p.name} className="aspect-[4/5] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]" /> : <span className="block aspect-[4/5] w-full" />}
                </span>
                <span className="mt-3 block line-clamp-2 font-display text-lg font-semibold leading-tight text-foreground">{p.name}</span>
                <span className="mt-1 block font-display text-base font-semibold text-brand-ink tabular">${p.price}</span>
              </button>
            ))}
          </div>
        </section>
      )}
      {comb.length > 0 && (
        <section aria-label="Combinaciones" className="mt-12 sm:mt-16">
          <Titulo eyebrow="Platillos de la carta; el total es la suma de sus precios" titulo="Para armar tu pedido" />
          <ul className="border-t border-border">
            {comb.map(c => (
              <li key={`${c.principal.id}-${c.extra.id}`} className="border-b border-border">
                <button type="button" onClick={() => abrir(c.principal)} className="flex w-full items-center justify-between gap-4 py-4 text-left transition-colors hover:text-brand-ink">
                  <span className="min-w-0">
                    <span className="block truncate font-display text-lg font-semibold text-foreground">{c.principal.name}</span>
                    <span className="block truncate text-sm text-muted">+ {c.extra.name}</span>
                  </span>
                  <span className="shrink-0 font-display text-xl font-semibold text-brand-ink tabular">${c.total}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div></div>
  )
}

/** Encabezado de sección: línea de contexto en versalitas y título grande en la letra del estilo. */
export function Titulo({ eyebrow, titulo }: { eyebrow: string; titulo: string }) {
  return (
    <div className="mb-6 sm:mb-8">
      <p className="mb-2 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.28em] text-muted"><span aria-hidden className="h-px w-6" style={{ background: 'var(--brand)' }} />{eyebrow}</p>
      <h2 className="font-display text-3xl font-semibold leading-none text-foreground sm:text-4xl">{titulo}</h2>
    </div>
  )
}
