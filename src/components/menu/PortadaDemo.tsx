'use client'

/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from 'react'
import { useDemo } from '@/lib/demoCliente'
import type { EstiloId } from '@/lib/estilos'

/**
 * ¿Esta foto sirve de portada? La foto de un platillo (casi cuadrada y chica) estirada a lo ancho se ve borrosa y gigante en pantallas grandes,
 * así que como banner solo se usa una foto horizontal y grande; en el estilo cremoso solo sale en un círculo chico, y ahí basta con que no sea diminuta.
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

/**
 * Portada del demo de un prospecto, distinta en cada estilo. Usa su foto propia (la primera de su sitio) si la hay;
 * si no, solo su color. Solo muestra lo que se encontró: sin "vende" u horario, esas líneas no aparecen.
 */
export function PortadaDemo() {
  const demo = useDemo()
  const foto = useFotoDePortada(demo?.fotos[0]?.url, demo?.estilo)
  if (!demo?.estilo) return null
  const { nombre, ficha, estilo } = demo
  const vende = ficha.vende
  const horario = ficha.horario

  if (estilo === 'cremoso') {
    return (
      <section aria-label={nombre} className="mx-3 mt-3 max-w-[90vw] sm:mx-auto sm:w-full">
        <div
          className="relative overflow-hidden rounded-[2rem] px-6 py-9 text-center"
          style={{ background: 'linear-gradient(140deg, color-mix(in srgb, var(--brand) 38%, #fff), color-mix(in srgb, var(--brand) 12%, #fff))' }}
        >
          <span aria-hidden className="absolute -left-8 -top-10 h-32 w-32 rounded-full bg-white/40" />
          <span aria-hidden className="absolute -bottom-12 -right-6 h-36 w-36 rounded-full bg-white/30" />
          {foto && <img src={foto} alt="" className="relative mx-auto mb-4 h-28 w-28 rounded-full object-cover ring-4 ring-white/80" />}
          <h1 className="relative font-display text-3xl font-extrabold leading-tight text-foreground">{nombre}</h1>
          {vende && <p className="relative mx-auto mt-2 max-w-xs text-sm text-secondary">{vende}</p>}
          {horario && <p className="relative mx-auto mt-4 inline-block rounded-full bg-white/80 px-3 py-1 text-xs font-semibold text-secondary">{horario}</p>}
        </div>
      </section>
    )
  }

  if (estilo === 'cafe') {
    return (
      <section aria-label={nombre} className="relative overflow-hidden" style={{ background: 'var(--text)' }}>
        {foto && <img src={foto} alt="" className="absolute inset-0 h-full w-full object-cover opacity-50" />}
        {/* Velo oscuro: el texto claro se lee aunque la foto sea muy clara o tenga mucho dibujo */}
        {foto && <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/45 to-black/20" />}
        <div className="relative mx-auto flex max-w-[90vw] flex-col gap-1 px-4 py-8" style={{ color: 'var(--bg-base)' }}>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] opacity-75">Pide en línea</p>
          <h1 className="font-display text-3xl font-extrabold leading-tight">{nombre}</h1>
          {vende && <p className="max-w-sm text-sm opacity-85">{vende}</p>}
          {horario && <p className="mt-2 inline-flex w-fit items-center gap-2 border-t border-current/40 pt-2 text-xs opacity-80">{horario}</p>}
        </div>
        <div className="h-1.5" style={{ background: 'var(--brand)' }} />
      </section>
    )
  }

  if (estilo === 'oscuro') {
    return (
      <section aria-label={nombre} className="relative overflow-hidden border-b-4" style={{ borderColor: 'var(--brand)', background: 'radial-gradient(120% 140% at 85% 0%, color-mix(in srgb, var(--brand) 34%, var(--bg-base)) 0%, var(--bg-base) 62%)' }}>
        {foto && <img src={foto} alt="" className="absolute inset-0 h-full w-full object-cover opacity-40" />}
        {foto && <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/45 to-transparent" />}
        <div className="relative mx-auto flex max-w-[90vw] flex-col gap-2 px-4 py-9 sm:py-12">
          <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-brand-ink">Pide en línea</p>
          <h1 className="font-display text-5xl font-extrabold uppercase leading-[0.95] tracking-wide text-foreground sm:text-6xl">{nombre}</h1>
          {vende && <p className="max-w-md text-sm text-secondary">{vende}</p>}
          {horario && <p className="mt-1 inline-flex w-fit rounded-full border border-border-strong px-3 py-1 text-xs text-secondary">{horario}</p>}
        </div>
      </section>
    )
  }

  return (
    <section aria-label={nombre} className="mx-auto w-full max-w-[90vw] px-4 pt-6 text-center">
      {foto && <img src={foto} alt="" className="mb-5 aspect-[16/7] w-full rounded-[var(--radius-md)] object-cover" />}
      <div className="border-y-2 py-5" style={{ borderColor: 'var(--brand)' }}>
        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-muted">Pide en línea</p>
        <h1 className="mt-2 font-display text-4xl font-semibold italic leading-none text-foreground">{nombre}</h1>
        {vende && <p className="mx-auto mt-3 max-w-sm text-sm italic text-secondary">{vende}</p>}
        {horario && <p className="mt-3 text-xs uppercase tracking-widest text-muted">{horario}</p>}
      </div>
    </section>
  )
}
