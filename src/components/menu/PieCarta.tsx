'use client'

/* eslint-disable @next/next/no-img-element */
import { useNegocio } from '@/lib/demoCliente'
import { useImagenOpcional } from '@/lib/useImagenOpcional'
import { Ornamento } from './Destacados'

/** Ambiente genérico (de muestra) para la franja del pie; si el archivo todavía no existe, la franja no aparece. */
export const AMBIENTE_GENERICO = '/images/heros/menus/ambiente.webp'

/** Cierre de la carta: una franja de ambiente (opcional) y "Visítanos" con lo que se sepa del negocio (dirección, horario). Lo que no se encontró no se muestra. */
export function PieCarta() {
  const negocio = useNegocio()
  const ambiente = useImagenOpcional(AMBIENTE_GENERICO)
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
        </div>
      )}
    </footer>
  )
}
