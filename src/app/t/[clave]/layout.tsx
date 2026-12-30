import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { IS_DEMO } from '@/lib/demo'
import { claveValida } from '@/lib/demoPaquete'
import { cargarTienda, temaDeTienda } from '@/lib/tiendaPaquete'
import { CarritoProvider } from '@/tienda-muestra/CarritoContext'
import { AvisoAgregado, BarraMuestra, CarritoFlotante, Encabezado, Pie } from '@/tienda-muestra/components/Marco'
import { CSS } from '@/tienda-muestra/estilosGlobales'
import { cormorant, jost, oswald, robotoSlab } from '@/tienda-muestra/fuente'
import { FavoritosProvider } from '@/tienda-muestra/FavoritosContext'
import { TiendaProvider } from '@/tienda-muestra/TiendaContext'

export const metadata: Metadata = {
  title: 'Tienda de muestra',
  description: 'Tienda de muestra hecha por Ax Robles. No vende productos reales.',
  robots: { index: false, follow: false, nocache: true },
}

function NoDisponible({ titulo, texto }: { titulo: string; texto: string }) {
  return (
    <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24, textAlign: 'center', fontFamily: 'system-ui,sans-serif' }}>
      <div style={{ maxWidth: '28rem' }}><h1 style={{ fontWeight: 600, fontSize: '1.5rem', margin: '0 0 .75rem' }}>{titulo}</h1><p style={{ opacity: 0.75, lineHeight: 1.5, margin: 0 }}>{texto}</p></div>
    </main>
  )
}

async function Tienda({ params, children }: { params: Promise<{ clave: string }>; children: React.ReactNode }) {
  const { clave } = await params
  if (!claveValida(clave)) notFound()
  const t = await cargarTienda(clave)
  if (t.estado === 'error') return <NoDisponible titulo="La tienda no está disponible por ahora" texto="Intenta de nuevo en unos minutos." />
  if (t.estado !== 'ok') notFound()
  const { fondo, vars, clase, oscuro } = temaDeTienda(t.paquete.color, t.paquete.perfil, t.paquete.fondo)
  return (
    <>
      {/* Aquí no aplica la cinta de recorridos del demo de restaurante, y el fondo de la página es el de la tienda. */}
      <style dangerouslySetInnerHTML={{ __html: `[data-demo-banner]{display:none}body{background:${fondo}}${oscuro ? 'html{color-scheme:dark}' : ''}${CSS}` }} />
      <div style={vars as React.CSSProperties} className={`axj-root ${clase} ${jost.variable} ${cormorant.variable} ${robotoSlab.variable} ${oswald.variable} min-h-screen bg-background font-sans text-foreground antialiased`}>
        <TiendaProvider datos={t.datos}>
          <CarritoProvider><FavoritosProvider>
            <BarraMuestra />
            <Encabezado />
            <main className="py-10 sm:py-14">{children}</main>
            <Pie />
            <CarritoFlotante />
            <AvisoAgregado />
          </FavoritosProvider></CarritoProvider>
        </TiendaProvider>
      </div>
    </>
  )
}

/** Solo existe en el sitio de demos: en la tienda real responde 404. La página depende de la clave, así que se arma al pedirla. */
export default function TiendaProspectoLayout({ params, children }: { params: Promise<{ clave: string }>; children: React.ReactNode }) {
  if (!IS_DEMO) notFound()
  return <Suspense fallback={null}><Tienda params={params}>{children}</Tienda></Suspense>
}
