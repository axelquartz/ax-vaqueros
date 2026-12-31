import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { IS_DEMO } from '@/lib/demo'
import { CompararTienda } from './CompararTienda'

export const metadata: Metadata = { title: 'Comparar fondos de la tienda', robots: { index: false, follow: false } }

/** Los tres fondos de la tienda lado a lado, con el mismo paquete (sin publicar). Solo sitio de demos. */
export default function CompararTiendaPage() {
  if (!IS_DEMO) notFound()
  return <CompararTienda />
}
