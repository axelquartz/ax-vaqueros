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
          <Titulo eyebrow="Lo que más se pide" titulo="Selección de la casa" centrado />
          <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:justify-center sm:gap-6 sm:overflow-visible sm:px-0">
            {dest.map(p => (
              <button key={p.id} type="button" onClick={() => abrir(p)} className="group revela relative w-[68vw] max-w-72 shrink-0 snap-center overflow-hidden rounded-[var(--radius-lg)] bg-elevated text-left ring-1 ring-transparent transition-[transform,box-shadow] duration-500 ease-[var(--ease-luxe)] hover:-translate-y-1.5 hover:shadow-[0_24px_40px_-24px_rgba(0,0,0,0.7)] hover:ring-[color-mix(in_srgb,var(--brand)_55%,transparent)] sm:w-64 lg:w-72">
                {p.image ? <img src={p.image} alt={p.name} loading="lazy" decoding="async" className="foto-suave aspect-[4/5] w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.06]" /> : <span className="block aspect-[4/5] w-full" />}
                <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                <span className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
                  <span className="mb-2 block h-px w-8" style={{ background: 'var(--brand)' }} />
                  <span className="block line-clamp-2 font-display text-xl font-semibold leading-tight text-white sm:text-2xl">{p.name}</span>
                  <span className="precio mt-1 block text-base font-semibold tracking-wide text-white/85 tabular">${p.price}</span>
                </span>
              </button>
            ))}
          </div>
        </section>
      )}
      {comb.length > 0 && (
        <section aria-label="Combinaciones" className="mt-12 sm:mt-16">
          <Titulo eyebrow="Platillos de la carta; el total es la suma de sus precios" titulo="Para armar tu pedido" centrado />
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

/** Hilo con rombo al centro: el adorno de la carta. */
export function Ornamento({ className = '' }: { className?: string }) {
  return (
    <span aria-hidden className={`flex items-center justify-center gap-3 ${className}`}>
      <span className="h-px w-10" style={{ background: 'var(--brand)', opacity: 0.6 }} />
      <span className="h-1.5 w-1.5 rotate-45" style={{ background: 'var(--brand)' }} />
      <span className="h-px w-10" style={{ background: 'var(--brand)', opacity: 0.6 }} />
    </span>
  )
}

/** Encabezado de sección: línea de contexto en versalitas, título grande en la letra del estilo y el adorno. */
export function Titulo({ eyebrow, titulo, centrado = false }: { eyebrow: string; titulo: string; centrado?: boolean }) {
  return (
    <div className={`mb-8 sm:mb-10 ${centrado ? 'text-center' : ''}`}>
      <p className={`mb-3 text-[11px] font-semibold uppercase tracking-[0.3em] text-muted ${centrado ? '' : 'flex items-center gap-3'}`}>{!centrado && <span aria-hidden className="h-px w-6" style={{ background: 'var(--brand)' }} />}{eyebrow}</p>
      <h2 className="font-display text-3xl font-semibold leading-none text-foreground sm:text-5xl">{titulo}</h2>
      {centrado && <Ornamento className="mt-5" />}
    </div>
  )
}
