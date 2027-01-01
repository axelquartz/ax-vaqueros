import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { claveValida } from '@/lib/demoPaquete'
import { cargarServicios } from '@/lib/serviciosPaquete'
import { Envoltura } from '@/servicios-muestra/Envoltura'
import { PaginaServicios } from '@/servicios-muestra/PaginaServicios'
import { Bienvenida } from '@/components/layout/Bienvenida'

/** Colores de la bienvenida según el tema de la página. */
const TEMA_SERVICIOS = { carbon: { fondo: '#0D0D0F', tinta: '#F1EEE8' }, marfil: { fondo: '#F4EFE6', tinta: '#1E1B17' }, medianoche: { fondo: '#0B1220', tinta: '#E8EDF7' } } as const

async function Pagina({ params }: { params: Promise<{ clave: string }> }) {
  const { clave } = await params
  if (!claveValida(clave)) notFound()
  const s = await cargarServicios(clave)
  if (s.estado === 'error') return <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24, textAlign: 'center', fontFamily: 'system-ui,sans-serif' }}><div><h1 style={{ fontSize: '1.5rem' }}>La página no está disponible por ahora</h1><p style={{ opacity: 0.75 }}>Intenta de nuevo en unos minutos.</p></div></main>
  if (s.estado !== 'ok') notFound()
  const t = TEMA_SERVICIOS[s.paquete.tema ?? 'carbon']
  const logo = s.paquete.logo && s.paquete.logo.length < 120_000 && !s.paquete.logoTexto ? (s.paquete.tema === 'marfil' && s.paquete.logoClaro ? s.paquete.logoClaro : s.paquete.logo) : undefined
  return <>{s.paquete.vence && <Bienvenida nombre={s.paquete.nombre} logo={logo} colores={{ ...t, acento: s.paquete.color }} />}<Envoltura d={s.datos}><PaginaServicios x={s.datos} /></Envoltura></>
}

/** La página depende de la clave: se arma al pedirla. */
export default function PaginaProspecto({ params }: { params: Promise<{ clave: string }> }) {
  return <Suspense fallback={null}><Pagina params={params} /></Suspense>
}
