import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { IS_DEMO } from '@/lib/demo'

export const metadata: Metadata = {
  title: 'Página de muestra',
  description: 'Página de muestra hecha por Ax Robles. No es el sitio real del negocio.',
  robots: { index: false, follow: false, nocache: true },
}

/** Solo existe en el sitio de demos: en el sitio real responde 404. */
export default function PaginaProspectoLayout({ children }: { children: React.ReactNode }) {
  if (!IS_DEMO) notFound()
  return children
}
