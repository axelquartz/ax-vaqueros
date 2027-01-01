'use client'

/* eslint-disable @next/next/no-img-element */
import { useDemo, useNegocio } from '@/lib/demoCliente'
import { IS_DEMO } from '@/lib/demo'
import { ambienteDeMenu, giroDeMenu } from '@/lib/herosMenu'
import { useImagenOpcional } from '@/lib/useImagenOpcional'
import { Ornamento } from './Destacados'

/** Cierre de la carta: una franja de ambiente (opcional) y "Visítanos" con lo que se sepa del negocio (dirección, horario). Lo que no se encontró no se muestra. */
export function PieCarta() {
  const negocio = useNegocio()
  const demo = useDemo()
  // La franja de muestra es solo de los demos (nunca de la tienda real).
  const giro = demo ? giroDeMenu({ nombre: demo.nombre, vende: demo.ficha.vende, categorias: demo.menu?.categories.map(c => c.label), platillos: demo.menu?.products.map(x => x.name) }) : null
  const ambiente = useImagenOpcional(IS_DEMO ? ambienteDeMenu(giro) : undefined)
  const direccion = (negocio.address ?? '').trim()
  const horario = (negocio.horarioTexto ?? '').trim()
  if (!direccion && !horario && !ambiente) return null
  return (
    <footer aria-label="Visítanos" className="mt-4 border-t border-border">
      {ambiente && (
        <div className="relative h-48 overflow-hidden sm:h-72">
          <img src={ambiente} alt="" className="h-full w-full object-cover" />
          <span aria-hidden className="absolute inset-0 bg-gradient-to-b from-[var(--bg-base)] via-black/30 to-black/55" />
          <span className="absolute bottom-2 left-3 rounded bg-black/55 px-1.5 py-0.5 text-[10px] leading-none text-white/80 backdrop-blur-sm">Foto de muestra</span>
        </div>
      )}
      {(direccion || horario) && (
        <div className="mx-auto max-w-[min(90vw,720px)] px-4 py-14 text-center sm:py-20">
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.3em] text-muted">Te esperamos</p>
          <h2 className="font-display text-3xl font-semibold leading-none text-foreground sm:text-5xl">Visítanos</h2>
          <Ornamento className="my-6" />
          {direccion && <p className="text-base leading-relaxed text-secondary sm:text-lg">{direccion}</p>}
          {horario && <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">{horario}</p>}
          {direccion && <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${negocio.name} ${direccion}`)}`} target="_blank" rel="noopener" className="mt-7 inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-md)] border border-border-strong px-6 text-xs font-bold uppercase tracking-[0.2em] text-foreground transition-colors hover:border-[var(--brand)] hover:bg-[var(--brand)] hover:text-[var(--text-inverse,#14100D)]">Cómo llegar <span aria-hidden>→</span></a>}
        </div>
      )}
    </footer>
  )
}
