/**
 * Modo "solo Ax Joyas": un despliegue aparte (joyas.axrobles.com) que muestra ÚNICAMENTE la tienda de muestra. Se activa solo con NEXT_PUBLIC_SOLO_JOYAS=1 en el build
 * (junto con NEXT_PUBLIC_DEMO_MODE=1); el sitio real de Vaquero's y el sitio de demos nunca definen esa variable y no cambian.
 * En ese modo la portada "/" muestra la tienda y cualquier ruta del sistema de restaurantes (panel, pagos, demos, API…) regresa a la portada.
 */
export const SOLO_JOYAS = process.env.NEXT_PUBLIC_SOLO_JOYAS === '1'

/** Rutas del sistema de restaurantes que no existen en este sitio. */
export const RUTAS_DE_RESTAURANTE = ['admin', 'checkout', 'order', 'pedidos', 'repartidor', 'planes', 'privacidad', 'nosotros', 'd', 'g', 't', 'previa', 'api'] as const

export function reglasSoloJoyas() {
  return {
    /** La portada es la tienda (la dirección sigue siendo "/"). */
    reescrituras: [{ source: '/', destination: '/tienda-muestra' }],
    /** Todo lo demás del sistema de restaurantes vuelve a la portada. */
    redirecciones: RUTAS_DE_RESTAURANTE.flatMap(r => [
      { source: `/${r}`, destination: '/', permanent: false },
      { source: `/${r}/:path*`, destination: '/', permanent: false },
    ]),
  }
}
