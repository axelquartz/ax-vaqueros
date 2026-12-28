import { notFound } from 'next/navigation'
import { NOMBRE } from '@/lib/negocio'
import { FUNCIONES_NUEVAS } from '@/lib/funciones'
import { GuiaVisibilidad } from '@/components/merchant/GuiaVisibilidad'
import { AdminHeader } from '../AdminHeader'

export const metadata = { title: `Google e Instagram — ${NOMBRE}`, robots: { index: false } }

export default function AdminVisibilidadPage() {
  if (!FUNCIONES_NUEVAS) notFound()
  return (
    <div className="min-h-screen">
      <AdminHeader />
      <GuiaVisibilidad />
    </div>
  )
}
