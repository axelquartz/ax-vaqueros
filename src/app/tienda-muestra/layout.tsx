import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Jost } from 'next/font/google'
import { IS_DEMO } from '@/lib/demo'
import brand from '@/tienda-muestra/data/brand.json'
import { CarritoProvider } from '@/tienda-muestra/CarritoContext'
import { AvisoAgregado, BarraMuestra, CarritoFlotante, Encabezado, Pie } from '@/tienda-muestra/components/Marco'
import { PopupDescuento } from '@/tienda-muestra/components/PopupDescuento'

/** Geométrica al estilo Futura (Jost), con negritas para títulos; solo se carga en esta ruta. */
const serif = Jost({ subsets: ['latin'], weight: ['400', '500', '600', '700', '800'], variable: '--font-jost' })

export const metadata: Metadata = {
  title: `${brand.nombre} · tienda de muestra`,
  description: 'Tienda de muestra hecha por Ax Robles. No vende productos reales.',
  robots: { index: false, follow: false, nocache: true },
  // Icono propio (el del restaurante que trae el sitio por defecto no corresponde aquí).
  icons: { icon: [{ url: '/images/tienda-muestra/icono.svg', type: 'image/svg+xml' }], apple: [{ url: '/images/tienda-muestra/icono-180.png', sizes: '180x180' }] },
}

const p = brand.paleta
/** Tema claro propio de esta ruta: redefine los tokens solo dentro del contenedor, sin tocar el tema del restaurante. */
const TEMA = {
  '--bg-base': p.fondo, '--bg-surface': p.superficie, '--bg-elevated': '#EDE7DC', '--bg-overlay': '#E4DCCE',
  '--border-subtle': '#E9E2D7', '--border': p.linea, '--border-strong': '#BDB3A4',
  '--text': p.tinta, '--text-secondary': p.tintaSuave, '--text-muted': '#6B6259', '--text-inverse': p.fondo,
  '--brand': p.acento, '--brand-light': '#3A332C', '--brand-muted': '#8A7F72', '--brand-ink': p.acento,
  '--success': '#3F7D58', '--error': '#B4442F', '--warning': '#8E6410',
  '--f-display': 'var(--font-jost)', '--f-sans': 'var(--font-jost)',
} as React.CSSProperties

/** Entrada suave (subir 10 px y aparecer) y nada de movimiento si la persona pidió reducirlo. */
const CSS = '@keyframes axj-rise{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}.axj-rise{animation:axj-rise .9s cubic-bezier(.2,.7,.2,1) both}@keyframes axj-fade{from{opacity:0}to{opacity:1}}.axj-fade{animation:axj-fade .8s ease both}@keyframes axj-kb{from{transform:scale(1)}to{transform:scale(1.07)}}.axj-kb img{animation:axj-kb 26s ease-in-out infinite alternate}@keyframes axj-marquee{from{transform:translateX(0)}to{transform:translateX(-50%)}}.axj-marquee{animation:axj-marquee 42s linear infinite}.axj-marquee:hover{animation-play-state:paused}.axj-reveal{transition:opacity 1s cubic-bezier(.2,.7,.2,1),transform 1s cubic-bezier(.2,.7,.2,1)}.axj-reveal[data-oculto=true]{opacity:0;transform:translateY(28px)}@keyframes axj-pop{from{opacity:0;transform:translateY(18px) scale(.98)}to{opacity:1;transform:none}}.axj-pop{animation:axj-pop .7s cubic-bezier(.2,.7,.2,1) both}@keyframes axj-bump{0%{transform:scale(1)}40%{transform:scale(1.4)}100%{transform:scale(1)}}.axj-bump{animation:axj-bump .5s ease-out}.axj-root :focus-visible{outline:2px solid #1F1B17;outline-offset:3px}.axj-root .axj-oscuro :focus-visible,.axj-root .axj-oscuro:focus-visible{outline-color:#F5F1EA}@media (prefers-reduced-motion:reduce){.axj-rise,.axj-fade,.axj-pop,.axj-bump,.axj-marquee,.axj-kb img{animation:none}.axj-reveal{transition:none}.axj-reveal[data-oculto=true]{opacity:1;transform:none}}'

/** Solo existe en el sitio de demos: en la tienda real responde 404, como /previa. */
export default function TiendaMuestraLayout({ children }: { children: React.ReactNode }) {
  if (!IS_DEMO) notFound()
  return (
    <>
      {/* Aquí no aplica la cinta de recorridos del demo de restaurante, y el fondo de la página es el de la tienda. */}
      <style dangerouslySetInnerHTML={{ __html: `[data-demo-banner]{display:none}body{background:${p.fondo}}${CSS}` }} />
      <div style={TEMA} className={`axj-root ${serif.variable} min-h-screen bg-background font-sans text-foreground antialiased`}>
        <CarritoProvider>
          <BarraMuestra />
          <Encabezado />
          <main className="py-10 sm:py-14">{children}</main>
          <Pie />
          <CarritoFlotante />
          <AvisoAgregado />
          <PopupDescuento />
        </CarritoProvider>
      </div>
    </>
  )
}
