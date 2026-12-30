import { describe, expect, it } from 'vitest'
import { RUTAS_DE_RESTAURANTE, SOLO_JOYAS, reglasSoloJoyas } from '@/lib/soloJoyas'

describe('modo solo Ax Joyas (despliegue aparte)', () => {
  it('no está activo por defecto: el sitio real y el de demos no cambian', () => { expect(SOLO_JOYAS).toBe(false) })
  it('la portada es la tienda y nada más se reescribe', () => {
    const r = reglasSoloJoyas()
    expect(r.reescrituras).toEqual([{ source: '/', destination: '/tienda-muestra' }])
  })
  it('las rutas del sistema de restaurantes regresan a la portada, con y sin subrutas', () => {
    const r = reglasSoloJoyas().redirecciones
    expect(r).toHaveLength(RUTAS_DE_RESTAURANTE.length * 2)
    for (const ruta of ['admin', 'api', 'checkout', 'd', 'g', 't', 'previa', 'repartidor']) {
      expect(r).toContainEqual({ source: `/${ruta}`, destination: '/', permanent: false })
      expect(r).toContainEqual({ source: `/${ruta}/:path*`, destination: '/', permanent: false })
    }
  })
  it('nunca toca la tienda ni sus archivos', () => {
    const origenes = reglasSoloJoyas().redirecciones.map(x => x.source)
    expect(origenes.some(o => o.startsWith('/tienda-muestra') || o.startsWith('/images') || o.startsWith('/_next'))).toBe(false)
  })
})
