import { Suspense } from 'react'
import type { Metadata, Viewport } from 'next'
import { Big_Shoulders, Instrument_Sans, Nunito, Manrope, Fraunces, Playfair_Display, Roboto_Slab, Poppins } from 'next/font/google'
import './globals.css'
import { CartProvider } from '@/context/CartContext'
import { HostBadgeInset } from '@/components/layout/HostBadgeInset'
import { DemoBanner } from '@/components/layout/DemoBanner'
import { DemoShell } from '@/components/layout/DemoShell'
import { IS_DEMO } from '@/lib/demo'
import { SOLO_JOYAS } from '@/lib/soloJoyas'
import marcaJson from '@/data/brand.json'
import business from '@/data/business.json'
import { cssDeMarca, type Marca } from '@/lib/brand'
import { NOMBRE } from '@/lib/negocio'

const display = Big_Shoulders({ variable: '--font-big-shoulders', subsets: ['latin'], weight: ['600', '700', '800'] })
const sans    = Instrument_Sans({ variable: '--font-instrument-sans', subsets: ['latin'] })

// Tipografías de los estilos de demo de prospecto: sin precarga, solo se descargan cuando un demo las usa.
const nunito   = Nunito({ variable: '--font-nunito', subsets: ['latin'], weight: ['500', '700', '800'], preload: false })
const manrope  = Manrope({ variable: '--font-manrope', subsets: ['latin'], weight: ['500', '700', '800'], preload: false })
const fraunces = Fraunces({ variable: '--font-fraunces', subsets: ['latin'], weight: ['500', '600', '700'], preload: false })

const playfair = Playfair_Display({ variable: '--font-playfair', subsets: ['latin'], weight: ['500', '600', '700'], preload: false })
const robotoSlab = Roboto_Slab({ variable: '--font-roboto-slab', subsets: ['latin'], weight: ['500', '700'], preload: false })
const poppins = Poppins({ variable: '--font-poppins', subsets: ['latin'], weight: ['500', '600', '700'], preload: false })

const marca = marcaJson as Marca
const cssMarca = cssDeMarca(marca)

export const metadata: Metadata = {
  title: marca.titulo ?? `${NOMBRE} — Pide en línea`,
  description: (business as { seoDescription?: string }).seoDescription ?? `Pide en línea en ${NOMBRE}: recoge, en mesa o a domicilio.`,
  // El demo no debe indexarse ni competir con el sitio real
  ...(IS_DEMO ? { robots: { index: false, follow: false } } : {}),
}

export const viewport: Viewport = {
  themeColor: '#14100D',
  colorScheme: 'dark',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" style={{ colorScheme: 'dark' }} className={`dark ${display.variable} ${sans.variable} ${nunito.variable} ${manrope.variable} ${fraunces.variable} ${playfair.variable} ${robotoSlab.variable} ${poppins.variable} h-full antialiased`}>
      {/* Capa de marca: el color del restaurante (src/data/brand.json) reemplaza la paleta de Vaquero's */}
      {cssMarca && <head><style dangerouslySetInnerHTML={{ __html: cssMarca }} /></head>}
      {/* pb: el final de la página nunca queda bajo la insignia del hosting */}
      <body className="min-h-full flex flex-col bg-background text-foreground pb-[var(--host-badge-inset,0px)]">
        <HostBadgeInset />
        <CartProvider>
          {/* Solo en el sitio de demos: la marca del prospecto (cookie de la visita) se aplica a todo el sitio. El sitio real no pasa por aquí. */}
          {/* En el despliegue aparte de Ax Joyas no hay demos de prospectos: sin la cookie y la lectura por visita, las páginas se sirven estáticas desde el CDN. */}
          {IS_DEMO && !SOLO_JOYAS ? <Suspense fallback={<DemoBanner giros={false} />}><DemoShell>{children}</DemoShell></Suspense> : children}
        </CartProvider>
      </body>
    </html>
  )
}
