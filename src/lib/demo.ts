/**
 * Versión demo para prospectos (sitio separado del real).
 *
 * Se activa SOLO con NEXT_PUBLIC_DEMO_MODE=1 en el build del sitio demo; el
 * sitio real nunca define esa variable y conserva todas sus protecciones.
 *
 * El demo es autocontenido y NO habla con ningún servicio de pago ni de datos:
 * sin Mercado Pago (pago simulado), sin Supabase (los pedidos viven en el
 * navegador de cada visitante, así nadie ve ni pisa los de otros), sin
 * geocodificación externa (direcciones de ejemplo) y con GPS del repartidor
 * simulado. Es imposible cobrar de verdad desde aquí.
 */
export const IS_DEMO = process.env.NEXT_PUBLIC_DEMO_MODE === '1'

/**
 * ¿Se permite operar sin pasarela de pago / sin firma de webhook?
 * Solo en desarrollo y en el demo; en producción del sitio real, nunca.
 */
export function allowsUnpaidMode(): boolean {
  return IS_DEMO || process.env.NODE_ENV !== 'production'
}

/** Único repartidor del demo (la asignación se hace desde el panel) */
export const DEMO_RIDER = { userId: 'demo-rider', name: 'Repartidor demo' }

/** Direcciones de ejemplo (Zapopan / Guadalajara) para el buscador del checkout */
export const DEMO_ADDRESSES = [
  { label: 'Av. Santa Margarita 81, Santa Margarita, Zapopan', lat: 20.7313, lng: -103.4079 },
  { label: 'Av. Patria 1891, Jardines Universidad, Zapopan', lat: 20.712, lng: -103.41 },
  { label: 'Av. Vallarta 3000, Arcos Vallarta, Guadalajara', lat: 20.674, lng: -103.389 },
  { label: 'Av. Américas 1500, Country Club, Guadalajara', lat: 20.687, lng: -103.369 },
  { label: 'Plaza Andares, Puerta de Hierro, Zapopan', lat: 20.71, lng: -103.413 },
]
