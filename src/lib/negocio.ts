import business from '@/data/business.json'
import marcaJson from '@/data/brand.json'

/**
 * Nombre del restaurante para títulos, manifiesto, cobros y textos del sistema.
 * Sale de src/data/business.json, que el alta automática escribe por tienda,
 * así que cada tienda nueva muestra su nombre sin tocar el código.
 */
export const NOMBRE: string = business.name

/** Logo chico para mapas y avisos: el que subió el restaurante, o el original si no subió uno. */
const marcaLogo = marcaJson as { logo: { src: string } | null; iconoSvg?: boolean }
export const LOGO_CHICO: string = marcaLogo.logo?.src ?? (marcaLogo.iconoSvg ? '/icon.svg' : '/images/brand/logo-small.png')
