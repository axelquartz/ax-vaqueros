'use client'

/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useDemo, useNegocio } from '@/lib/demoCliente'
import { horarioCorto } from '@/lib/horarioCorto'
import type { EstiloId } from '@/lib/estilos'
import { useImagenOpcional } from '@/lib/useImagenOpcional'
import { Ornamento } from './Destacados'

import { giroDeMenu, portadasDeMenu } from '@/lib/herosMenu'

/**
 * ¿Esta foto sirve de fondo de la portada? La foto de un platillo (casi cuadrada y chica) estirada a lo ancho se ve borrosa y gigante en pantallas grandes,
 * así que como fondo solo se usa una foto horizontal y grande.
 */
export function fotoSirveDePortada(ancho: number, alto: number, estilo: EstiloId): boolean {
  if (!ancho || !alto) return false
  if (estilo === 'cremoso') return Math.min(ancho, alto) >= 280
  return ancho >= 1400 && ancho / alto >= 1.5
}

/** De las fotos del negocio, la primera que ya cargó y sirve de portada (horizontal y grande); mientras tanto, o si ninguna cumple, no hay foto. Prueba hasta 6. */
function useFotoDePortada(urls: string[], estilo: EstiloId | undefined): string | undefined {
  const [ok, setOk] = useState<string | undefined>()
  const clave = urls.slice(0, 6).join('|')
  useEffect(() => {
    setOk(undefined)
    const lista = clave ? clave.split('|') : []
    if (!lista.length || !estilo) return
    let vivo = true
    const probar = (i: number) => {
      if (!vivo || i >= lista.length) return
      const img = new Image()
      img.onload = () => { if (!vivo) return; if (fotoSirveDePortada(img.naturalWidth, img.naturalHeight, estilo)) setOk(lista[i]); else probar(i + 1) }
      img.onerror = () => probar(i + 1)
      img.src = lista[i]
    }
    probar(0)
    return () => { vivo = false }
  }, [clave, estilo])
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
  const propia = useFotoDePortada((demo?.fotos ?? []).map(f => f.url), demo?.estilo)
  // Sin foto propia: la portada de muestra del giro (tacos, cortes, café…), deducido de lo que dice y vende el negocio.
  const giro = demo ? giroDeMenu({ nombre: demo.nombre, vende: demo.ficha.vende, categorias: demo.menu?.categories.map(c => c.label), platillos: demo.menu?.products.map(x => x.name) }) : null
  const generica = useImagenOpcional(demo ? portadasDeMenu(giro) : undefined)
  const foto = propia ?? generica
  const h = useHorarioCorto(demo?.ficha.horario ?? '')
  // La tienda real y los demos de giro (sin prospecto): misma portada, más baja, porque ahí quien llega viene a pedir.
  const compacta = !demo
  const nombre = demo?.nombre ?? negocio.name
  const ficha = { vende: demo?.ficha.vende ?? negocio.tagline ?? '' }
  const conFoto = !!foto
  const oscura = conFoto || estilo === 'oscuro' || estilo === 'cafe'
  const izquierda = estilo === 'oscuro' && !conFoto

  // Entrada escalonada de la portada (no en la tienda real: ahí quien llega viene a pedir).
  const ent = (n: number) => (compacta ? {} : { className: 'ent', style: { ['--i' as string]: n } })
  const contenido = (
    <div className={`relative mx-auto flex w-full ${compacta ? '' : 'min-h-[68svh] justify-center sm:min-h-[74svh]'} max-w-[min(90vw,1200px)] flex-col ${compacta ? 'gap-2 py-6 sm:py-8' : (conFoto ? 'gap-5 pb-28 pt-12 sm:gap-6 sm:pb-44 sm:pt-20' : 'gap-5 py-12 sm:gap-6 sm:py-20')} ${izquierda ? 'items-start text-left' : 'items-center text-center'}`}>
      <p {...ent(0)} className={`${compacta ? 'hidden' : 'flex ent'} items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.32em] ${oscura ? 'text-white/75' : 'text-secondary'}`}>
        <span aria-hidden className="h-px w-8" style={{ background: 'var(--brand)' }} />
        Nuestra carta
        {!izquierda && <span aria-hidden className="h-px w-8" style={{ background: 'var(--brand)' }} />}
      </p>
      <h1 {...ent(1)} className={`${compacta ? ''  : 'ent'} ${compacta ? 'font-display text-3xl font-extrabold uppercase leading-none tracking-wide sm:text-4xl' : TITULO[estilo]} ${oscura ? 'text-white' : 'text-foreground'} text-balance`}>{nombre}</h1>
      <div {...ent(2)} className={compacta ? '' : 'ent'}><Lema texto={ficha.vende} className={`max-w-xl ${oscura ? 'text-white/85' : 'text-secondary'}`} /></div>
      {!compacta && !izquierda && <div className="trazo" style={{ ['--i' as string]: 3 }}><Ornamento /></div>}
      <div {...ent(4)} className={`${compacta ? '' : 'ent'} flex flex-wrap items-center gap-3 pt-1 ${izquierda ? '' : 'justify-center'}`}>
        {!compacta && <a href="#menu" className="cta-brillo inline-flex min-h-11 items-center rounded-[var(--radius-md)] px-7 text-xs font-bold uppercase tracking-[0.2em] transition-[opacity,transform] duration-300 hover:-translate-y-0.5 hover:opacity-90" style={{ background: 'var(--brand)', color: 'var(--text-inverse, #14100D)' }}>Ver el menú</a>}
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
        {conFoto && <img src={foto} alt="" className="kb absolute inset-0 -z-10 h-full w-full object-cover opacity-70" />}
        {conFoto && <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-b from-black/55 via-black/45 to-black/75" />}
        {conFoto && !propia && <span className="absolute bottom-2 left-3 z-10 rounded bg-black/55 px-1.5 py-0.5 text-[10px] leading-none text-white/80 backdrop-blur-sm">Foto de muestra</span>}
        {!compacta && <span aria-hidden className="pointer-events-none absolute inset-3.5 -z-10 border sm:inset-6" style={{ borderColor: 'color-mix(in srgb, var(--brand) 35%, transparent)' }} />}
        {!compacta && <a href="#menu" aria-label="Ir a la carta" className="absolute bottom-5 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.3em] text-white/70 sm:flex">Descubre<span aria-hidden className="flota h-8 w-px bg-white/40" /></a>}
        {estilo === 'cafe' && !conFoto && <div aria-hidden className="absolute inset-0 -z-10 opacity-30" style={{ background: 'radial-gradient(90% 140% at 50% 0%, color-mix(in srgb, var(--brand) 55%, transparent), transparent 70%)' }} />}
        {!compacta && <span aria-hidden className="grano pointer-events-none absolute inset-0 -z-10" />}
        {contenido}
      </section>
    )
  }
  return (
    <section aria-label={nombre} className="relative isolate overflow-hidden border-b border-border" style={{ background: estilo === 'cremoso' ? 'linear-gradient(160deg, color-mix(in srgb, var(--brand) 22%, var(--bg-base)), var(--bg-base) 70%)' : 'var(--bg-base)' }}>
      {!compacta && <span aria-hidden className="pointer-events-none absolute inset-3.5 -z-10 border sm:inset-6" style={{ borderColor: 'color-mix(in srgb, var(--brand) 40%, transparent)' }} />}
      {contenido}
    </section>
  )
}
