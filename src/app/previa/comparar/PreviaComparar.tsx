'use client'

import { useEffect, useState } from 'react'
import { partesDeHash } from '@/lib/previaDemo'
import { ESTILOS } from '@/lib/estilos'

const NOMBRES: Record<string, string> = { cremoso: 'Cremoso pastel', cafe: 'Café tostado', mesa: 'Mesa cálida', oscuro: 'Oscuro brasa' }
const ANCHO = 390, ALTO = 780, SEP = 16

/** Cuatro vistas previas (una por estilo) con el mismo paquete, en marcos de celular. Cada una es /previa con #p=<paquete>&e=<estilo>: nada se guarda ni se publica. */
export function PreviaComparar() {
  const [h, setH] = useState<ReturnType<typeof partesDeHash> | 'error' | null>(null)
  const [escala, setEscala] = useState(1)
  useEffect(() => {
    setH(partesDeHash(window.location.hash) ?? 'error')
    const ajustar = () => setEscala(Math.min(1, Math.max(0.4, (window.innerWidth - 32 - SEP * (ESTILOS.length - 1)) / (ANCHO * ESTILOS.length))))
    ajustar(); window.addEventListener('resize', ajustar)
    return () => window.removeEventListener('resize', ajustar)
  }, [])

  if (h === null) return <p className="p-8 text-center text-sm text-muted">Armando la comparación…</p>
  if (h === 'error') return <p role="alert" className="p-8 text-center text-sm text-muted">Esta comparación no es válida o está incompleta. Ábrela otra vez desde AxOps.</p>
  const base = process.env.NEXT_PUBLIC_BASE_PATH ?? ''
  return (
    <main className="min-h-screen px-4 py-6">
      <h1 className="font-display text-2xl font-bold text-foreground">Compara los estilos</h1>
      <p className="mt-1 text-sm text-secondary">Es tu demo real con cada estilo. No está publicado: solo lo ves tú. Elige el estilo en AxOps y guárdalo.</p>
      <div className="mt-5 flex flex-wrap justify-center gap-4" style={{ gap: SEP }}>
        {ESTILOS.map(e => (
          <section key={e} aria-label={`Estilo ${NOMBRES[e]}`} style={{ width: ANCHO * escala }}>
            <p className="mb-2 text-sm font-semibold text-foreground">{NOMBRES[e]}{h.s === e ? ' · sugerido' : ''}</p>
            <div className="overflow-hidden rounded-2xl border border-border" style={{ width: ANCHO * escala, height: ALTO * escala }}>
              <iframe title={`Demo con estilo ${NOMBRES[e]}`} src={`${base}/previa#p=${h.p}&e=${e}`} loading="lazy" style={{ width: ANCHO, height: ALTO, border: 0, transform: `scale(${escala})`, transformOrigin: '0 0' }} />
            </div>
            <a href={`${base}/previa#p=${h.p}&e=${e}`} target="_blank" rel="noopener" className="mt-2 inline-block text-xs text-brand-ink underline">Abrir este estilo a pantalla completa</a>
          </section>
        ))}
      </div>
    </main>
  )
}
