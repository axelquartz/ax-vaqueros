import { NOMBRE } from '@/lib/negocio'
import marcaJson from '@/data/brand.json'
import type { Marca } from '@/lib/brand'
import type { MetadataRoute } from 'next'

/** Permite instalar el sitio como app (necesario para recibir push en iPhone) */
export default function manifest(): MetadataRoute.Manifest {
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
