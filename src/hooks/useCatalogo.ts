'use client'

import menuData from '@/data/menu.json'
import { useDemo } from '@/lib/demoCliente'
import type { MenuData } from '@/types/menu'

/** Menú de la pantalla: el del demo de un prospecto (paquete v2) o el de la piel del sitio. Funciona igual en servidor y navegador. */
export function useCatalogo(): MenuData {
  const demo = useDemo()
  return demo?.menu ?? (menuData as unknown as MenuData)
}
