'use client'

import { useEffect, useState } from 'react'

const ANCHO = 390, ALTO = 780, SEP = 16

export type OpcionComparar = { id: string; nombre: string }

/** Las vistas previas (una por estilo, fondo o tema) con el mismo paquete, en marcos de celular. Cada una es <ruta>#p=<paquete>&e=<opción>: nada se guarda ni se publica. */
export function Comparador({ ruta, opciones, titulo, que, leer, etiquetaSugerido = 'sugerido' }: { etiquetaSugerido?: string; ruta: string; opciones: OpcionComparar[]; titulo: string; que: string; leer: (hash: string) => { p: string; s: string | null } | null }) {
  const [h, setH] = useState<{ p: string; s: string | null } | 'error' | null>(null)
  const [escala, setEscala] = useState(1)
  useEffect(() => {
    setH(leer(window.location.hash) ?? 'error')
    const ajustar = () => setEscala(Math.min(1, Math.max(0.4, (window.innerWidth - 32 - SEP * (opciones.length - 1)) / (ANCHO * opciones.length))))
    ajustar(); window.addEventListener('resize', ajustar)
    return () => window.removeEventListener('resize', ajustar)
  }, [leer, opciones.length])

  if (h === null) return <p className="p-8 text-center text-sm text-muted">Armando la comparación…</p>
  if (h === 'error') return <p role="alert" className="p-8 text-center text-sm text-muted">Esta comparación no es válida o está incompleta. Ábrela otra vez desde AxOps.</p>
  const base = process.env.NEXT_PUBLIC_BASE_PATH ?? ''
  return (
    <main className="min-h-screen px-4 py-6">
      <h1 className="font-display text-2xl font-bold text-foreground">{titulo}</h1>
      <p className="mt-1 text-sm text-secondary">Es tu demo real con {que}. No está publicado: solo lo ves tú. Elígelo en AxOps y guárdalo.</p>
      <div className="mt-5 flex flex-wrap justify-center gap-4" style={{ gap: SEP }}>
        {opciones.map(e => (
          <section key={e.id} aria-label={`${que}: ${e.nombre}`} style={{ width: ANCHO * escala }}>
            <p className="mb-2 text-sm font-semibold text-foreground">{e.nombre}{h.s === e.id ? ` · ${etiquetaSugerido}` : ''}</p>
            <div className="overflow-hidden rounded-2xl border border-border" style={{ width: ANCHO * escala, height: ALTO * escala }}>
              <iframe title={`Demo con ${e.nombre}`} src={`${base}${ruta}#p=${h.p}&e=${e.id}`} loading="lazy" style={{ width: ANCHO, height: ALTO, border: 0, transform: `scale(${escala})`, transformOrigin: '0 0' }} />
            </div>
            <a href={`${base}${ruta}#p=${h.p}&e=${e.id}`} target="_blank" rel="noopener" className="mt-2 inline-block text-xs text-brand-ink underline">Abrir a pantalla completa</a>
          </section>
        ))}
      </div>
    </main>
  )
}
