import type { Metadata, Viewport } from 'next'
import { Big_Shoulders, Instrument_Sans } from 'next/font/google'
import './globals.css'
import { CartProvider } from '@/context/CartContext'
import { HostBadgeInset } from '@/components/layout/HostBadgeInset'
import { DemoBanner } from '@/components/layout/DemoBanner'
import { IS_DEMO } from '@/lib/demo'

const display = Big_Shoulders({ variable: '--font-big-shoulders', subsets: ['latin'], weight: ['600', '700', '800'] })
const sans    = Instrument_Sans({ variable: '--font-instrument-sans', subsets: ['latin'] })

export const metadata: Metadata = {
  title: "Vaquero Wings — Pide en línea",
  description: 'Pide en línea las alitas, boneless y banderillas de Vaquero Wings en Zapopan: recoge, en mesa o a domicilio.',
  // El demo no debe indexarse ni competir con el sitio real
  ...(IS_DEMO ? { robots: { index: false, follow: false } } : {}),
}

export const viewport: Viewport = {
  themeColor: '#14100D',
  colorScheme: 'dark',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" style={{ colorScheme: 'dark' }} className={`dark ${display.variable} ${sans.variable} h-full antialiased`}>
      {/* pb: el final de la página nunca queda bajo la insignia del hosting */}
      <body className="min-h-full flex flex-col bg-background text-foreground pb-[var(--host-badge-inset,0px)]">
        <HostBadgeInset />
        <DemoBanner />
        <CartProvider>
          {children}
        </CartProvider>
      </body>
    </html>
  )
}
