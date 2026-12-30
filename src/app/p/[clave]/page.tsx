import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { claveValida } from '@/lib/demoPaquete'
import { cargarServicios } from '@/lib/serviciosPaquete'
import { Envoltura } from '@/servicios-muestra/Envoltura'
import { PaginaServicios } from '@/servicios-muestra/PaginaServicios'

async function Pagina({ params }: { params: Promise<{ clave: string }> }) {
  const { clave } = await params
  if (!claveValida(clave)) notFound()
  const s = await cargarServicios(clave)
  if (s.estado === 'error') return <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24, textAlign: 'center', fontFamily: 'system-ui,sans-serif' }}><div><h1 style={{ fontSize: '1.5rem' }}>La página no está disponible por ahora</h1><p style={{ opacity: 0.75 }}>Intenta de nuevo en unos minutos.</p></div></main>
  if (s.estado !== 'ok') notFound()
  return <Envoltura d={s.datos}><PaginaServicios x={s.datos} /></Envoltura>
}

/** La página depende de la clave: se arma al pedirla. */
export default function PaginaProspecto({ params }: { params: Promise<{ clave: string }> }) {
  return <Suspense fallback={null}><Pagina params={params} /></Suspense>
}
