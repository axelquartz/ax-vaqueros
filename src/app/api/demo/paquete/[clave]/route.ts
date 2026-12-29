import { NextRequest, NextResponse } from 'next/server'
import { IS_DEMO } from '@/lib/demo'
import { claveValida, leerPaqueteLocal } from '@/lib/demoPaquete'
import { rateLimit } from '@/lib/rateLimit'

/**
 * Paquete de un demo vigente, ya validado, para los despliegues de giro (/g/<giro>) que no tienen la llave secreta.
 * Solo existe en el sitio de demos y solo responde si esta instancia tiene la llave (la raíz de producción). Con la clave
 * (larga y al azar) se puede ver exactamente lo mismo que al abrir la liga del demo.
 */
export async function GET(req: NextRequest, { params }: { params: Promise<{ clave: string }> }) {
  if (!IS_DEMO) return new NextResponse(null, { status: 404 })
  if (!rateLimit(req, 'demo-paquete', 120, 60_000)) return new NextResponse(null, { status: 429 })
  const { clave } = await params
  if (!claveValida(clave)) return new NextResponse(null, { status: 404 })
  const lectura = await leerPaqueteLocal(clave)
  if (lectura.estado === 'error') return new NextResponse(null, { status: 503 })
  if (lectura.estado !== 'ok') return new NextResponse(null, { status: 404 })
  return NextResponse.json({ paquete: lectura.paquete }, { headers: { 'cache-control': 'public, max-age=0, s-maxage=300, stale-while-revalidate=60', 'x-robots-tag': 'noindex' } })
}
