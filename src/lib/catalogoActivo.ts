import menuData from '@/data/menu.json'
import type { MenuData } from '@/types/menu'

/**
 * Menú que está usando la pestaña: el del demo de un prospecto (viene en su paquete v2) o, si no hay,
 * el compilado en la piel del sitio (menu.json).
 *
 * SOLO para código que corre en el navegador (historial y pedidos de ejemplo, precios del lado del cliente):
 * en el servidor es un valor compartido entre visitas, así que ahí el menú se pasa explícito (ver menuDelDemoActual).
 * Los componentes usan el hook useCatalogo(), que sí sirve en el servidor.
 */
let activo: MenuData | null = null

export function fijarCatalogoActivo(menu: MenuData | null) {
  if (typeof window !== 'undefined') activo = menu
}

export const hayCatalogoDemo = () => activo !== null
export const catalogoActivo = (): MenuData => activo ?? (menuData as unknown as MenuData)
