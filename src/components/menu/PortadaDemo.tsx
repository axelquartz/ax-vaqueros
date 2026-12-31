'use client'

/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useDemo, useNegocio } from '@/lib/demoCliente'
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
    <span className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-1.5 text-[11px] font-semibold uppercase leading-none tracking-[0.14em] ${claro ? 'border-white/35 text-white/90' : 'border-border-strong text-secondary'}`}>
      {h.abierto !== null && <span aria-hidden className={`h-1.5 w-1.5 rounded-full ${h.abierto ? 'bg-success' : 'bg-muted'}`} />}
      {h.texto}
    </span>
  )
}

/** El lema del negocio: hasta tres líneas y "Ver más" solo si de verdad no cabe. */
function Lema({ texto, className = '' }: { texto: string; className?: string }) {
  const [abierta, setAbierta] = useState(false)
  const [desborda, setDesborda] = useState(false)
  const ref = useRef<HTMLParagraphElement>(null)
  useEffect(() => { const el = ref.current; if (el && !abierta) setDesborda(el.scrollHeight > el.clientHeight + 1) }, [texto, abierta])
  if (!texto) return null
  return (
    <div className={className}>
      <p ref={ref} className={`text-base leading-relaxed sm:text-lg ${abierta ? '' : 'line-clamp-3'}`}>{texto}</p>
      {(desborda || abierta) && (
        <button type="button" onClick={() => setAbierta(a => !a)} aria-expanded={abierta} className="mt-1 text-xs font-semibold uppercase tracking-[0.14em] underline underline-offset-4">{abierta ? 'Ver menos' : 'Ver más'}</button>
      )}
    </div>
  )
}

/** Cómo se ve el título en cada estilo: la voz de la marca está en la letra. */
const TITULO: Record<EstiloId, string> = {
  cremoso: 'font-display text-[2.6rem] font-extrabold leading-[1] tracking-tight sm:text-6xl',
  cafe: 'font-display text-[2.6rem] font-extrabold leading-[1] tracking-tight sm:text-6xl',
  mesa: 'font-display text-[2.7rem] font-medium italic leading-[1] tracking-tight sm:text-7xl',
  oscuro: 'font-display text-5xl font-extrabold uppercase leading-[0.92] tracking-wide sm:text-7xl',
}

/**
 * Portada del demo de un prospecto: la presentación del negocio, no una franja. Una línea de contexto, el nombre grande en la letra de su estilo, su lema, el horario
 * y el paso a la carta. Mucho aire y filetes finos; con una foto propia buena, de fondo. Solo muestra lo que se encontró (el texto ya viene sin notas internas).
 */
export function PortadaDemo() {
  const demo = useDemo()
  const negocio = useNegocio()
  const estilo: EstiloId = demo?.estilo ?? 'oscuro'
  const foto = useFotoDePortada(demo?.fotos[0]?.url, demo?.estilo)
  const h = useHorarioCorto(demo?.ficha.horario ?? '')
  // La tienda real y los demos de giro (sin prospecto): misma portada, más baja, porque ahí quien llega viene a pedir.
  const compacta = !demo
  const nombre = demo?.nombre ?? negocio.name
  const ficha = { vende: demo?.ficha.vende ?? negocio.tagline ?? '' }
  const conFoto = !!foto && (estilo === 'cafe' || estilo === 'oscuro')
  const oscura = conFoto || estilo === 'oscuro' || estilo === 'cafe'
  const izquierda = estilo === 'oscuro' || conFoto

  const contenido = (
    <div className={`relative mx-auto flex w-full max-w-[min(90vw,1200px)] flex-col px-4 ${compacta ? 'gap-2 py-6 sm:py-8' : 'gap-5 py-12 sm:gap-6 sm:py-20'} ${izquierda ? 'items-start text-left' : 'items-center text-center'}`}>
      <p className={`${compacta ? 'hidden' : 'flex'} items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.32em] ${oscura ? 'text-white/75' : 'text-secondary'}`}>
        <span aria-hidden className="h-px w-8" style={{ background: 'var(--brand)' }} />
        Nuestra carta
        {!izquierda && <span aria-hidden className="h-px w-8" style={{ background: 'var(--brand)' }} />}
      </p>
      <h1 className={`${compacta ? 'font-display text-3xl font-extrabold uppercase leading-none tracking-wide sm:text-4xl' : TITULO[estilo]} ${oscura ? 'text-white' : 'text-foreground'} text-balance`}>{nombre}</h1>
      <Lema texto={ficha.vende} className={`max-w-xl ${oscura ? 'text-white/85' : 'text-secondary'}`} />
      <div className={`flex flex-wrap items-center gap-3 pt-1 ${izquierda ? '' : 'justify-center'}`}>
        {!compacta && <a href="#menu" className="inline-flex min-h-11 items-center rounded-[var(--radius-md)] px-7 text-xs font-bold uppercase tracking-[0.2em] transition-opacity hover:opacity-90" style={{ background: 'var(--brand)', color: 'var(--text-inverse, #14100D)' }}>Ver el menú</a>}
        <Chip h={h} claro={oscura} />
      </div>
    </div>
  )

  const fondoOscuro = estilo === 'oscuro'
    ? 'radial-gradient(120% 160% at 85% 0%, color-mix(in srgb, var(--brand-2, var(--brand)) 26%, var(--bg-base)) 0%, var(--bg-base) 62%)'
    : 'var(--text)'
  if (oscura) {
    return (
      <section aria-label={nombre} className="relative isolate overflow-hidden border-b" style={{ background: fondoOscuro, borderColor: 'var(--brand)' }}>
        {conFoto && <img src={foto} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-45" />}
        {conFoto && <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-black/80 via-black/50 to-black/10" />}
        {estilo === 'cafe' && !conFoto && <div aria-hidden className="absolute inset-0 -z-10 opacity-30" style={{ background: 'radial-gradient(90% 140% at 50% 0%, color-mix(in srgb, var(--brand) 55%, transparent), transparent 70%)' }} />}
        {contenido}
      </section>
    )
  }
  return (
    <section aria-label={nombre} className="relative isolate overflow-hidden border-b border-border" style={{ background: estilo === 'cremoso' ? 'linear-gradient(160deg, color-mix(in srgb, var(--brand) 22%, var(--bg-base)), var(--bg-base) 70%)' : 'var(--bg-base)' }}>
      {contenido}
    </section>
  )
}
