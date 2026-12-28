'use client'

/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useDemo } from '@/lib/demoCliente'
import { horarioCorto } from '@/lib/horarioCorto'
import type { EstiloId } from '@/lib/estilos'

/**
 * ¿Esta foto sirve de fondo de la portada? La foto de un platillo (casi cuadrada y chica) estirada a lo ancho se ve borrosa y gigante en pantallas grandes,
 * así que como fondo solo se usa una foto horizontal y grande.
 */
export function fotoSirveDePortada(ancho: number, alto: number, estilo: EstiloId): boolean {
  if (!ancho || !alto) return false
  if (estilo === 'cremoso') return Math.min(ancho, alto) >= 280
  return ancho >= 1400 && ancho / alto >= 1.5
}

/** Devuelve la URL solo cuando la imagen ya cargó y cumple; mientras tanto (o si no cumple) no hay foto. */
function useFotoDePortada(url: string | undefined, estilo: EstiloId | undefined): string | undefined {
  const [ok, setOk] = useState<string | undefined>()
  useEffect(() => {
    setOk(undefined)
    if (!url || !estilo) return
    let vivo = true
    const img = new Image()
    img.onload = () => { if (vivo && fotoSirveDePortada(img.naturalWidth, img.naturalHeight, estilo)) setOk(url) }
    img.src = url
    return () => { vivo = false }
  }, [url, estilo])
  return ok
}

/** Horario corto ("Abierto · hasta las 22:00"). Se calcula en el navegador con la hora de Guadalajara; si el horario no se entiende, el texto limpio si es corto, o nada. */
function useHorarioCorto(horario: string): { abierto: boolean | null; texto: string } | null {
  const [h, setH] = useState<{ abierto: boolean | null; texto: string } | null>(null)
  useEffect(() => {
    if (!horario) { setH(null); return }
    const r = horarioCorto(horario)
    setH(r ?? (horario.length <= 36 ? { abierto: null, texto: horario } : null))
  }, [horario])
  return h
}

function Chip({ h, claro }: { h: { abierto: boolean | null; texto: string } | null; claro?: boolean }) {
  if (!h) return null
  return (
    <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold leading-none ${claro ? 'border-white/30 text-white/90' : 'border-border-strong text-secondary'}`}>
      {h.abierto !== null && <span aria-hidden className={`h-1.5 w-1.5 rounded-full ${h.abierto ? 'bg-success' : 'bg-muted'}`} />}
      {h.texto}
    </span>
  )
}

/** Una línea con "Ver más" (solo si de verdad no cabe). */
function Descripcion({ texto, className = '' }: { texto: string; className?: string }) {
  const [abierta, setAbierta] = useState(false)
  const [desborda, setDesborda] = useState(false)
  const ref = useRef<HTMLParagraphElement>(null)
  useEffect(() => { const el = ref.current; if (el && !abierta) setDesborda(el.scrollWidth > el.clientWidth + 1) }, [texto, abierta])
  if (!texto) return null
  return (
    <div className={`flex items-baseline gap-2 ${abierta ? 'flex-wrap' : ''} ${className}`}>
      <p ref={ref} className={`text-xs leading-snug sm:text-sm ${abierta ? '' : 'min-w-0 flex-1 truncate'}`}>{texto}</p>
      {(desborda || abierta) && (
        <button type="button" onClick={() => setAbierta(a => !a)} aria-expanded={abierta} className="shrink-0 text-xs font-semibold underline underline-offset-2">{abierta ? 'Ver menos' : 'Ver más'}</button>
      )}
    </div>
  )
}

/**
 * Portada compacta del demo de un prospecto (una franja, no un bloque): nombre y horario corto en una línea y la descripción en otra, con "Ver más".
 * Distinta en cada estilo, pero del mismo alto. Solo muestra lo que se encontró (el texto ya viene sin notas internas).
 */
export function PortadaDemo() {
  const demo = useDemo()
  const foto = useFotoDePortada(demo?.fotos[0]?.url, demo?.estilo)
  const h = useHorarioCorto(demo?.ficha.horario ?? '')
  if (!demo?.estilo) return null
  const { nombre, ficha, estilo } = demo

  const contenido = (titulo: string, claro = false): ReactNode => (
    <div className="mx-auto flex w-full max-w-[90vw] flex-col gap-1 px-4 py-3">
      <div className="flex items-center justify-between gap-3">
        <h1 className={titulo}>{nombre}</h1>
        <Chip h={h} claro={claro} />
      </div>
      <Descripcion texto={ficha.vende} className={claro ? 'text-white/85' : 'text-secondary'} />
    </div>
  )

  if (estilo === 'cremoso') {
    return (
      <section aria-label={nombre} className="mx-3 mt-3 max-w-[90vw] overflow-hidden rounded-[1.5rem] sm:mx-auto sm:w-full" style={{ background: 'linear-gradient(140deg, color-mix(in srgb, var(--brand) 34%, #fff), color-mix(in srgb, var(--brand-2, var(--brand)) 14%, #fff))' }}>
        {contenido('font-display text-xl font-extrabold leading-tight text-foreground sm:text-2xl')}
      </section>
    )
  }
  if (estilo === 'cafe') {
    return (
      <section aria-label={nombre} className="relative overflow-hidden" style={{ background: 'var(--text)', color: 'var(--bg-base)' }}>
        {foto && <img src={foto} alt="" className="absolute inset-0 h-full w-full object-cover opacity-40" />}
        {foto && <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/45 to-black/20" />}
        <div className="relative">{contenido('font-display text-xl font-extrabold leading-tight sm:text-2xl', true)}</div>
        <div className="h-1" style={{ background: 'linear-gradient(90deg, var(--brand), var(--brand-2, var(--brand)))' }} />
      </section>
    )
  }
  if (estilo === 'oscuro') {
    return (
      <section aria-label={nombre} className="relative overflow-hidden border-b-[3px]" style={{ borderColor: 'var(--brand)', background: 'radial-gradient(120% 220% at 90% 0%, color-mix(in srgb, var(--brand-2, var(--brand)) 30%, var(--bg-base)) 0%, var(--bg-base) 62%)' }}>
        {foto && <img src={foto} alt="" className="absolute inset-0 h-full w-full object-cover opacity-30" />}
        {foto && <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/45 to-transparent" />}
        <div className="relative">{contenido('font-display text-2xl font-extrabold uppercase leading-none tracking-wide text-foreground sm:text-3xl')}</div>
      </section>
    )
  }
  return (
    <section aria-label={nombre} className="mx-auto w-full max-w-[90vw] border-y-2 text-foreground" style={{ borderColor: 'var(--brand)' }}>
      {contenido('font-display text-2xl font-semibold italic leading-none text-foreground sm:text-3xl')}
    </section>
  )
}
