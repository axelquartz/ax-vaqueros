import { CONTENEDOR } from '@/tienda-muestra/estilos'
import { notFound } from 'next/navigation'
import { catalogo, piezaPorId } from '@/tienda-muestra/lib/catalogo'
import { FichaPieza } from '@/tienda-muestra/components/FichaPieza'

export function generateStaticParams() { return catalogo.piezas.map(p => ({ id: p.id })) }

export default async function PiezaMuestra({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const pieza = piezaPorId(id)
  if (!pieza) notFound()
  return <div className={CONTENEDOR}><FichaPieza pieza={pieza} /></div>
}
