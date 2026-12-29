import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { IS_DEMO } from '@/lib/demo'
import brand from '@/tienda-muestra/data/brand.json'
import { CarritoProvider } from '@/tienda-muestra/CarritoContext'
import { BarraMuestra, CarritoFlotante, Encabezado, Pie } from '@/tienda-muestra/components/Marco'

export const metadata: Metadata = {
  title: `${brand.nombre} · tienda de muestra`,
  description: 'Tienda de muestra hecha por Ax Robles. No vende productos reales.',
  robots: { index: false, follow: false, nocache: true },
}

const p = brand.paleta
/** Tema claro propio de esta ruta: redefine los tokens solo dentro del contenedor, sin tocar el tema del restaurante. */
const TEMA = {
  '--bg-base': p.fondo, '--bg-surface': p.superficie, '--bg-elevated': '#F1EBE2', '--bg-overlay': '#E9E1D5',
  '--border-subtle': '#EFE8DD', '--border': p.linea, '--border-strong': '#CDBFAC',
  '--text': p.tinta, '--text-secondary': p.tintaSuave, '--text-muted': '#74695E', '--text-inverse': p.fondo,
  '--brand': p.acento, '--brand-light': '#A47751', '--brand-muted': '#C9A98A', '--brand-ink': p.acento,
  '--success': '#3F7D58', '--error': '#B4442F', '--warning': '#8E6410',
  '--f-display': 'var(--font-fraunces)', '--f-sans': 'var(--font-instrument-sans)',
} as React.CSSProperties

/** Solo existe en el sitio de demos: en la tienda real responde 404, como /previa. */
export default function TiendaMuestraLayout({ children }: { children: React.ReactNode }) {
  if (!IS_DEMO) notFound()
  return (
    <>
      {/* Aquí no aplica la cinta de recorridos del demo de restaurante, y el fondo de la página es el de la tienda. */}
      <style dangerouslySetInnerHTML={{ __html: `[data-demo-banner]{display:none}body{background:${p.fondo}}` }} />
      <div style={TEMA} className="min-h-screen bg-background font-sans text-foreground">
        <CarritoProvider>
          <BarraMuestra />
          <Encabezado />
          <main className="mx-auto max-w-5xl px-4 py-6">{children}</main>
          <Pie />
          <CarritoFlotante />
        </CarritoProvider>
      </div>
    </>
  )
}
