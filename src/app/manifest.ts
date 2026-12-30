import { NOMBRE } from '@/lib/negocio'
import marcaJson from '@/data/brand.json'
import type { Marca } from '@/lib/brand'
import { SOLO_JOYAS } from '@/lib/soloJoyas'
import type { MetadataRoute } from 'next'

/** Permite instalar el sitio como app (necesario para recibir push en iPhone) */
export default function manifest(): MetadataRoute.Manifest {
  // Despliegue aparte de Ax Joyas: su propio nombre y colores (no los de ningún restaurante).
  if (SOLO_JOYAS) return { name: 'Ax Joyas · tienda de muestra', short_name: 'Ax Joyas', description: 'Tienda de muestra hecha por Ax Robles. No vende productos reales.', start_url: '/', display: 'standalone', background_color: '#FCFAF6', theme_color: '#1B1815', icons: [{ src: '/images/tienda-muestra/icono-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' }, { src: '/images/tienda-muestra/icono-180.png', sizes: '180x180', type: 'image/png' }] }
  return {
    name: NOMBRE,
    short_name: NOMBRE.slice(0, 12),
    description: `Pide en línea en ${NOMBRE}`,
    start_url: '/',
    display: 'standalone',
    background_color: '#14100D',
    theme_color: '#14100D',
    icons: (marcaJson as Marca).iconoSvg
      ? [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }]
      : [
          { src: '/icon.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: '/apple-icon.png', sizes: '180x180', type: 'image/png' },
        ],
  }
}
