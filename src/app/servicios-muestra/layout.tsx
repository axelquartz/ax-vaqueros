import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { IS_DEMO } from '@/lib/demo'

export const metadata: Metadata = {
  title: 'Gravitas Firma Legal · página de muestra',
  description: 'Página de muestra hecha por Ax Robles: así se vería la página de un despacho, consultorio o negocio de servicios. No es un despacho real.',
  robots: { index: false, follow: false, nocache: true },
}

/** Solo existe en el sitio de demos: en el sitio real responde 404. */
export default function ServiciosMuestraLayout({ children }: { children: React.ReactNode }) {
  if (!IS_DEMO) notFound()
  return children
}
