import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { IS_DEMO } from '@/lib/demo'
import { PreviaServicios } from './PreviaServicios'

export const metadata: Metadata = { title: 'Vista previa de la página de servicios', robots: { index: false, follow: false } }

/** Vista previa de una página de servicios sin publicar (solo sitio de demos): el paquete viaja en el fragmento de la dirección, no en el servidor. */
export default function PreviaServiciosPage() {
  if (!IS_DEMO) notFound()
  return <PreviaServicios />
}
