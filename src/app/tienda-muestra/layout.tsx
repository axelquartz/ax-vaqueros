import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { IS_DEMO } from '@/lib/demo'
import brand from '@/tienda-muestra/data/brand.json'
import { CarritoProvider } from '@/tienda-muestra/CarritoContext'
import { AvisoAgregado, BarraMuestra, CarritoFlotante, Encabezado, Pie } from '@/tienda-muestra/components/Marco'
import { PopupDescuento } from '@/tienda-muestra/components/PopupDescuento'
import { CSS } from '@/tienda-muestra/estilosGlobales'
import { bodoni, cormorant, jost } from '@/tienda-muestra/fuente'
import { FavoritosProvider } from '@/tienda-muestra/FavoritosContext'


export const metadata: Metadata = {
  title: `${brand.nombre} · tienda de muestra`,
  description: 'Tienda de muestra hecha por Ax Robles. No vende productos reales.',
  robots: { index: false, follow: false, nocache: true },
  // Icono propio (el del restaurante que trae el sitio por defecto no corresponde aquí).
  icons: { icon: [{ url: '/images/tienda-muestra/icono-48.png', sizes: '48x48', type: 'image/png' }, { url: '/images/tienda-muestra/icono-512.png', sizes: '512x512', type: 'image/png' }], apple: [{ url: '/images/tienda-muestra/icono-180.png', sizes: '180x180' }] },
}

const p = brand.paleta
/** Tema claro propio de esta ruta: redefine los tokens solo dentro del contenedor, sin tocar el tema del restaurante. */
const TEMA = {
  '--bg-base': p.fondo, '--bg-surface': p.superficie, '--bg-elevated': '#F4EFE6', '--bg-overlay': '#EAE3D6',
  '--border-subtle': '#F0EADF', '--border': p.linea, '--border-strong': '#CBC1AF',
  '--text': p.tinta, '--text-secondary': p.tintaSuave, '--text-muted': '#70675D', '--text-inverse': p.fondo,
  '--brand': p.acento, '--brand-light': '#3A332C', '--brand-muted': '#8A7F72', '--brand-ink': p.acento,
  '--success': '#3F7D58', '--error': '#B4442F', '--warning': '#8E6410',
  '--f-display': 'var(--font-jost)', '--f-sans': 'var(--font-jost)',
} as React.CSSProperties


/** Solo existe en el sitio de demos: en la tienda real responde 404, como /previa. */
export default function TiendaMuestraLayout({ children }: { children: React.ReactNode }) {
  if (!IS_DEMO) notFound()
  return (
    <>
      {/* Aquí no aplica la cinta de recorridos del demo de restaurante, y el fondo de la página es el de la tienda. */}
      <style dangerouslySetInnerHTML={{ __html: `[data-demo-banner]{display:none}body{background:${p.fondo}}${CSS}` }} />
      <div style={TEMA} className={`axj-root axj-serif ${jost.variable} ${cormorant.variable} ${bodoni.variable} min-h-screen bg-background font-sans text-foreground antialiased`}>
        <CarritoProvider><FavoritosProvider>
          <BarraMuestra />
          <Encabezado />
          <main className="py-10 sm:py-14">{children}</main>
          <Pie />
          <CarritoFlotante />
          <AvisoAgregado />
          <PopupDescuento />
        </FavoritosProvider></CarritoProvider>
      </div>
    </>
  )
}
