import { notFound } from 'next/navigation'
import { cargarTienda } from '@/lib/tiendaPaquete'
import { FichaPieza } from '@/tienda-muestra/components/FichaPieza'
import { CONTENEDOR } from '@/tienda-muestra/estilos'
import { piezaPorId } from '@/tienda-muestra/lib/catalogo'

export default async function PiezaTienda({ params }: { params: Promise<{ clave: string; id: string }> }) {
  const { clave, id } = await params
  const t = await cargarTienda(clave)
  if (t.estado !== 'ok') notFound()
  const pieza = piezaPorId(id, t.datos.catalogo)
  if (!pieza) notFound()
  return <div className={CONTENEDOR}><FichaPieza pieza={pieza} /></div>
}
