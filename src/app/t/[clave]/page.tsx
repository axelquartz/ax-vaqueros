import { notFound } from 'next/navigation'
import { cargarTienda } from '@/lib/tiendaPaquete'
import { InicioTiendaVista } from '@/tienda-muestra/InicioTienda'

export default async function InicioTienda({ params }: { params: Promise<{ clave: string }> }) {
  const { clave } = await params
  const t = await cargarTienda(clave)
  if (t.estado !== 'ok') notFound()
  return <InicioTiendaVista paquete={t.paquete} datos={t.datos} />
}
