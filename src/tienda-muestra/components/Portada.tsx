'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { Foto } from '@/tienda-muestra/components/Foto'
import { mx } from '@/tienda-muestra/lib/catalogo'
import { CONTENEDOR } from '@/tienda-muestra/estilos'

export interface Diapositiva {
  src: string
  /** Versión vertical para celular (si no hay, se recorta la horizontal). */
  movil?: string
  alt: string
  /** object-position en celular (recorte vertical) */
  posicion: string
  /** Escritorio: desplaza la foto hacia la derecha (escala desde el borde izquierdo) para que las joyas no queden bajo el texto. */
  escritorio?: string
  /** La pieza del catálogo que luce la foto. Si la foto muestra joyas que no están en el catálogo, no se inventa una pieza: se enlaza a una colección. */
  pieza?: { id: string; nombre: string; precio: number }
  coleccion?: { id: string; nombre: string }
}
export interface TextosPortada { etiqueta: string; titulo: string[]; texto: string; cta: string; cta2: string; lateral: string; guia: string }

const DURACION_MS = 4500
const CHAMPAGNE = '#CDB88E'

const BTN_CLARO = 'inline-flex h-14 items-center justify-center bg-inverse px-10 text-xs font-bold uppercase tracking-[0.22em] text-foreground transition-[opacity,transform] duration-300 hover:opacity-90 active:scale-[0.98]'

/**
 * Portada de campaña de Ax Joyas: tres fotos que se funden despacio, con zoom lento y grano de película, y un titular enorme que se revela línea por línea.
 * Cada foto enlaza a la pieza que luce ("En la campaña"). Avanza sola cada 4.5 s, pero se detiene al pasar el cursor, al enfocar con teclado, con el botón de pausa
 * y siempre que la persona pidió reducir el movimiento (entonces solo cambia con los botones).
 */
export function Portada({ textos: h, diapositivas, base }: { textos: TextosPortada; diapositivas: Diapositiva[]; base: string }) {
  const n = diapositivas.length
  const [i, setI] = useState(0)
  const [ciclo, setCiclo] = useState(0) // reinicia el reloj y la barra de progreso
  const [pausa, setPausa] = useState(false)
  const [encima, setEncima] = useState(false)
  const [reducido, setReducido] = useState(false)
  useEffect(() => { // eslint-disable-next-line react-hooks/set-state-in-effect
    setReducido(window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  }, [])
  const andando = !pausa && !encima && !reducido && n > 1
  useEffect(() => {
    if (!andando) return
    const t = window.setTimeout(() => { setI(k => (k + 1) % n); setCiclo(c => c + 1) }, DURACION_MS)
    return () => window.clearTimeout(t)
  }, [andando, i, ciclo, n])

  const ir = (k: number) => { setI(k); setCiclo(c => c + 1) }
  const actual = diapositivas[i]

  return (
    <section aria-roledescription="carrusel" aria-label="Campaña de la colección"
      onMouseEnter={() => setEncima(true)} onMouseLeave={() => setEncima(false)} onFocusCapture={() => setEncima(true)} onBlurCapture={() => setEncima(false)}
      className={`axj-oscuro axj-grano relative isolate overflow-hidden bg-foreground text-inverse md:h-[calc(100svh-11.5rem)] md:max-h-[1000px] md:min-h-[640px] ${andando ? '' : 'axj-pausado'}`}>
      {/* Fotos de la campaña */}
      <div className="relative md:absolute md:inset-0">
        <div className="relative aspect-[4/5] md:aspect-auto md:h-full">
          {diapositivas.map((d, k) => (
            <div key={d.src} role="group" aria-roledescription="diapositiva" aria-label={`${k + 1} de ${n}`} aria-hidden={k !== i}
              className={`absolute inset-0 transition-opacity duration-[1600ms] ease-in-out ${k === i ? 'opacity-100' : 'opacity-0'}`}>
              <div className={`h-full w-full ${d.escritorio ?? ''}`}>
                <div className={`h-full w-full ${k === i ? 'axj-kb2' : ''}`}>
                  <Foto src={d.src} srcMovil={d.movil} alt={d.alt} eager={k === 0} etiquetaDerecha etiquetaArribaMovil posicion={d.posicion} className="h-full w-full" />
                </div>
              </div>
            </div>
          ))}
        </div>
        {/* Celular: la foto se funde con el fondo oscuro hacia abajo */}
        <div aria-hidden className="absolute inset-x-0 bottom-0 z-[1] h-[72%] bg-gradient-to-b from-transparent via-foreground/80 to-foreground md:hidden" />
      </div>
      {/* Escritorio: degradado de izquierda a derecha y sombra baja que funden el texto con la foto */}
      <div aria-hidden className="absolute inset-0 z-[1] hidden bg-[linear-gradient(90deg,rgba(27,24,21,.95)_0%,rgba(27,24,21,.78)_30%,rgba(27,24,21,.2)_62%,rgba(27,24,21,.05)_100%),linear-gradient(0deg,rgba(27,24,21,.55)_0%,transparent_38%)] md:block" />
      {/* Marco fino, como en una galería */}
      <div aria-hidden className="pointer-events-none absolute inset-5 z-[3] hidden border border-inverse/25 md:block" />
      {/* Texto lateral, en vertical */}
      <p aria-hidden className="absolute left-8 top-1/2 z-[4] hidden -translate-y-1/2 rotate-180 text-[10px] font-semibold uppercase tracking-[0.5em] text-inverse/60 [writing-mode:vertical-rl] xl:block">{h.lateral}</p>

      {/* Mensaje */}
      <div className={`${CONTENEDOR} relative z-10 -mt-28 pb-10 sm:-mt-40 md:absolute md:inset-x-0 md:bottom-0 md:mt-0 md:pb-28 xl:pl-24`}>
        <div className="max-w-[60rem]">
          <p className="axj-hero-1 flex items-center gap-4 text-[11px] font-semibold uppercase tracking-[0.4em] text-inverse/85 sm:text-xs">
            <span aria-hidden className="block h-px w-10 sm:w-14" style={{ background: CHAMPAGNE }} />{h.etiqueta}
          </p>
          <h1 className="font-display mt-6 text-[clamp(3.1rem,7.1vw,7.3rem)] leading-[0.94] text-inverse sm:mt-8">
            <span className="axj-linea"><span style={{ animationDelay: '.15s' }}>{h.titulo[0]}</span></span>
            <span className="axj-linea"><span style={{ animationDelay: '.42s' }}><em className="text-inverse/90">{h.titulo[1]}</em></span></span>
          </h1>
          <p className="axj-hero-3 mt-8 max-w-[27rem] text-base leading-relaxed text-inverse/80 sm:text-[1.05rem]">{h.texto}</p>
          <div className="axj-hero-4 mt-10 flex flex-wrap items-center gap-x-9 gap-y-5">
            <a href="#colecciones" className={BTN_CLARO}>{h.cta}</a>
            <a href="#lo-mas-deseado" className="group inline-flex min-h-[44px] items-center gap-3 text-xs font-bold uppercase tracking-[0.22em] text-inverse">
              <span className="border-b pb-1 transition-colors duration-300" style={{ borderColor: CHAMPAGNE }}>{h.cta2}</span>
              <span aria-hidden className="transition-transform duration-500 group-hover:translate-x-1.5">→</span>
            </a>
          </div>
        </div>
      </div>

      {/* Pieza de la campaña, contador, progreso y pausa */}
      <div className="relative z-10 px-5 pb-12 sm:px-10 md:absolute md:bottom-12 md:right-14 md:w-[22rem] md:p-0">
        <Link href={actual.pieza ? `${base}/pieza/${actual.pieza.id}` : `${base}/coleccion/${actual.coleccion?.id ?? ''}`} className="group flex items-end justify-between gap-6 border-t border-inverse/40 pt-4 transition-colors hover:border-inverse">
          <span>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.34em] text-inverse/60">En la campaña</span>
            <span className="font-display mt-1.5 block text-[1.7rem] italic leading-none text-inverse">{actual.pieza?.nombre ?? actual.coleccion?.nombre}</span>
          </span>
          <span className="shrink-0 pb-0.5 text-sm tracking-wide text-inverse">{actual.pieza ? mx(actual.pieza.precio) : 'Ver la colección'} <span aria-hidden className="inline-block transition-transform duration-500 group-hover:translate-x-1.5">→</span></span>
        </Link>
        <div className="mt-5 flex items-center gap-4">
          <p className="font-display text-base tabular-nums text-inverse" aria-hidden>{String(i + 1).padStart(2, '0')} <span className="text-inverse/50">/ {String(n).padStart(2, '0')}</span></p>
          <div className="flex flex-1 items-center gap-2" role="group" aria-label="Elegir imagen de la campaña">
            {diapositivas.map((d, k) => (
              <button key={d.src} type="button" onClick={() => ir(k)} aria-current={k === i ? 'true' : undefined} aria-label={`Ver la imagen ${k + 1} de ${n}`} className="group relative flex h-11 flex-1 items-center">
                <span className="relative block h-px w-full bg-inverse/30 transition-all group-hover:h-[2px]">
                  {k < i && <span className="absolute inset-0 bg-inverse" />}
                  {k === i && (andando || pausa || encima ? <span key={ciclo} className="axj-progreso absolute inset-0 bg-inverse" style={{ ['--dur' as string]: `${DURACION_MS}ms` }} /> : <span className="absolute inset-0 bg-inverse" />)}
                </span>
              </button>
            ))}
          </div>
          {n > 1 && !reducido && (
            <button type="button" aria-pressed={pausa} onClick={() => { setPausa(p => !p); setCiclo(c => c + 1) }} aria-label={pausa ? 'Reanudar la campaña' : 'Pausar la campaña'}
              className="flex h-11 w-11 shrink-0 items-center justify-center text-inverse transition-opacity hover:opacity-70">
              {pausa
                ? <svg viewBox="0 0 24 24" aria-hidden className="h-4 w-4" fill="currentColor"><path d="M7 4.5v15l12-7.5z" /></svg>
                : <svg viewBox="0 0 24 24" aria-hidden className="h-4 w-4" fill="currentColor"><path d="M6 4.5h4v15H6zM14 4.5h4v15h-4z" /></svg>}
            </button>
          )}
        </div>
      </div>

      {/* Invitación a bajar */}
      <a href="#colecciones" aria-label="Ir a las colecciones" className="absolute bottom-7 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.4em] text-inverse/70 transition-colors hover:text-inverse xl:flex">
        {h.guia}<span aria-hidden className="axj-guia block h-12 w-px bg-inverse/70" />
      </a>
    </section>
  )
}
