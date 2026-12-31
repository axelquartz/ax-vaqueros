import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { IS_DEMO } from '@/lib/demo'
import { PreviaTienda } from './PreviaTienda'

export const metadata: Metadata = { title: 'Vista previa de la tienda', robots: { index: false, follow: false } }

/** Vista previa de una tienda sin publicar (solo sitio de demos): el paquete viaja en el fragmento de la dirección, no en el servidor. */
export default function PreviaTiendaPage() {
  if (!IS_DEMO) notFound()
  return <PreviaTienda />
}
