/**
 * Versión demo para prospectos (sitio separado del real).
 *
 * Se activa SOLO con NEXT_PUBLIC_DEMO_MODE=1 en el build del sitio demo; el
 * sitio real nunca define esa variable y conserva todas sus protecciones.
 * Candados que abre: horario (siempre abierto) y acceso con un clic a los
 * paneles (con cuentas de un proyecto Supabase aparte). Candado que cierra:
 * nunca cobra de verdad (solo tokens de prueba TEST-…).
 */
export const IS_DEMO = process.env.NEXT_PUBLIC_DEMO_MODE === '1'

/** Tarjeta de prueba de Mercado Pago (México) para el recorrido del cliente */
export const DEMO_TEST_CARD = {
  number: '5474 9254 3267 0366',
  brand: 'Mastercard',
  holder: 'APRO',
  expiry: '11/30',
  cvv: '123',
}

export const DEMO_ACCOUNTS = {
  admin: { email: process.env.NEXT_PUBLIC_DEMO_ADMIN_EMAIL ?? '', password: process.env.NEXT_PUBLIC_DEMO_ADMIN_PASSWORD ?? '' },
  rider: { email: process.env.NEXT_PUBLIC_DEMO_RIDER_EMAIL ?? '', password: process.env.NEXT_PUBLIC_DEMO_RIDER_PASSWORD ?? '' },
}

/**
 * ¿Se permite operar sin pasarela de pago / sin firma de webhook?
 * Solo en desarrollo y en el demo; en producción del sitio real, nunca.
 */
export function allowsUnpaidMode(): boolean {
  return IS_DEMO || process.env.NODE_ENV !== 'production'
}
