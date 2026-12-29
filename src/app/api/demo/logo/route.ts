import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { IS_DEMO } from '@/lib/demo'
import { COOKIE_DEMO, claveValida, leerPaquete, logoComoImagen, logoDelPaquete, logoEsUrl } from '@/lib/demoPaquete'

/** Logo del demo que se está viendo (el de la cookie de esta visita), como imagen normal. Solo existe en el sitio de demos. */
export async function GET() {
  if (!IS_DEMO) return new NextResponse(null, { status: 404 })
  const clave = (await cookies()).get(COOKIE_DEMO)?.value
  if (!claveValida(clave)) return new NextResponse(null, { status: 404 })
  const lectura = await leerPaquete(clave)
  if (lectura.estado !== 'ok') return new NextResponse(null, { status: lectura.estado === 'error' ? 503 : 404 })
  // Logo ya subido a Storage: se manda a esa dirección (la sirve su CDN, no esta función).
  const direccion = logoDelPaquete(lectura.paquete)
  if (logoEsUrl(direccion)) return NextResponse.redirect(direccion, { status: 302, headers: { 'cache-control': 'private, max-age=300', 'vary': 'Cookie' } })
  const logo = logoComoImagen(lectura.paquete)
  if (!logo) return new NextResponse(null, { status: 404 })
  return new NextResponse(new Uint8Array(logo.bytes), {
    headers: { 'content-type': logo.tipo, 'cache-control': 'private, max-age=300', 'vary': 'Cookie', 'x-content-type-options': 'nosniff' },
  })
}
