import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { IS_DEMO } from '@/lib/demo'
import { CompararServicios } from './CompararServicios'

export const metadata: Metadata = { title: 'Comparar temas de la página de servicios', robots: { index: false, follow: false } }

/** Los temas de la página de servicios lado a lado, con el mismo paquete (sin publicar). Solo sitio de demos. */
export default function CompararServiciosPage() {
  if (!IS_DEMO) notFound()
  return <CompararServicios />
}
