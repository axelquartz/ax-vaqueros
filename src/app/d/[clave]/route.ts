import { NextRequest, NextResponse } from 'next/server'
import { IS_DEMO } from '@/lib/demo'
import { COOKIE_DEMO, claveValida, leerDemo, registrarApertura, rutaDeGiro } from '@/lib/demoPaquete'

/**
 * Entrada a un demo: /d/<clave>. Solo existe en el sitio de demos. Si la clave es de un demo vigente, guarda la clave en una cookie
 * de esta visita y manda al inicio, donde todo el sitio se ve con la marca de ese prospecto. Cuenta la apertura para AxOps.
 */
function pagina(titulo: string, texto: string, status: number) {
  const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>${titulo}</title></head>`
    + `<body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#14100D;color:#F3ECE1;font-family:system-ui,sans-serif;text-align:center;padding:24px">`
    + `<main style="max-width:28rem"><h1 style="font-weight:600;font-size:1.5rem;margin:0 0 .75rem">${titulo}</h1><p style="opacity:.75;line-height:1.5;margin:0">${texto}</p></main></body></html>`
  return new NextResponse(html, { status, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } })
}

export async function GET(_req: NextRequest, { params }: { params: Promise<{ clave: string }> }) {
  if (!IS_DEMO) return new NextResponse('No encontrado', { status: 404 })
  const { clave } = await params
  if (!claveValida(clave)) return pagina('Este demo no está disponible', 'La liga no es válida o ya venció. Pídele a AX Robles una nueva.', 404)

  // Esta es LA lectura de la visita (cuenta la apertura): siempre fresca; las páginas siguientes usan la copia en memoria.
  const lectura = await leerDemo(clave, undefined, { fresco: true })
  if (lectura.estado === 'error') return pagina('El demo no está disponible por ahora', 'Intenta de nuevo en unos minutos.', 503)
  if (lectura.estado !== 'ok') return pagina('Este demo no está disponible', 'La liga no es válida o ya venció. Pídele a AX Robles una nueva.', 404)

  await registrarApertura(clave, lectura.abiertoVeces)
  // Una tienda de demo vive en su propia ruta (/t/<clave>) y no necesita cookie: la clave va en la dirección.
  if (lectura.dato.tipo === 'servicios') return new NextResponse(null, { status: 307, headers: { location: `/p/${clave}`, 'cache-control': 'no-store' } })
  if (lectura.dato.tipo === 'tienda') return new NextResponse(null, { status: 307, headers: { location: `/t/${clave}`, 'cache-control': 'no-store' } })
  // Redirección RELATIVA: detrás de Netlify `req.url` trae la dirección interna del despliegue, y la cookie no viajaría a ese otro sitio.
  const res = new NextResponse(null, { status: 307, headers: { location: rutaDeGiro(lectura.dato.paquete.giro) } })
  res.cookies.set(COOKIE_DEMO, clave, { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 8, secure: process.env.NODE_ENV === 'production' })
  res.headers.set('cache-control', 'no-store')
  return res
}
