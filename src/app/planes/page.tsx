import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { IS_DEMO } from '@/lib/demo'
import { SiteHeader } from '@/components/layout/SiteHeader'
import { PlanesVs } from '@/components/planes/PlanesVs'

export const metadata: Metadata = { title: 'Cómo se vería con tu marca', robots: { index: false, follow: false } }

/** Comparador de planes del demo de un prospecto (solo sitio de demos): su menú con y sin marca propia. Los precios no están aquí: viven en axrobles.com. */
export default function PlanesPage() {
  if (!IS_DEMO) notFound()
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />
      <PlanesVs />
    </div>
  )
}
