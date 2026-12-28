import { slugDeNombre } from '@/lib/marcaEjemplo'

/** Dónde se da el siguiente paso, y de qué demo viene quien llega (clave pública del negocio, nunca la liga secreta del demo). */
export const URL_EMPEZAR = 'https://axrobles.com/empezar'
export const URL_PLANES = 'https://axrobles.com/#planes'

/** `https://axrobles.com/empezar?demo=k-grill&negocio=K%20Grill` (sin nombre: solo la dirección base). */
export function urlEmpezar(nombre?: string | null): string {
  const n = (nombre ?? '').trim()
  if (!n) return URL_EMPEZAR
  return `${URL_EMPEZAR}?demo=${slugDeNombre(n)}&negocio=${encodeURIComponent(n.slice(0, 80))}`
}
