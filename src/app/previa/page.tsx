import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { IS_DEMO } from '@/lib/demo'
import { PreviaCliente } from './PreviaCliente'

export const metadata: Metadata = { title: 'Vista previa del demo', robots: { index: false, follow: false } }

/** Vista previa de un demo sin publicar (solo sitio de demos): el paquete viaja en el fragmento de la dirección, no en el servidor. */
export default function PreviaPage() {
  if (!IS_DEMO) notFound()
  return <PreviaCliente />
}
