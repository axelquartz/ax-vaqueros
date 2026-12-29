import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { IS_DEMO } from '@/lib/demo'
import { PreviaComparar } from './PreviaComparar'

export const metadata: Metadata = { title: 'Comparar estilos del demo', robots: { index: false, follow: false } }

/** Los estilos del demo lado a lado, con el mismo paquete (sin publicar). Solo sitio de demos. */
export default function CompararPage() {
  if (!IS_DEMO) notFound()
  return <PreviaComparar />
}
