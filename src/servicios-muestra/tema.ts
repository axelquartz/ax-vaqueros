import { contraste, mezclar } from '@/lib/brand'
import type { DatosServicios } from './tipos'

const FONDO = '#0d0e0f'
/** El color de la marca sobre fondo oscuro: si no se lee (contraste menor a 4.5), se aclara hacia el blanco hasta que se lea. */
export function acentoLegible(color: string): string {
  let c = color
  for (let t = 0; t <= 1 && contraste(c, FONDO) < 4.5; t += 0.1) c = mezclar(color, t)
  return c
}
/** Variables CSS de la página: los dos acentos de la marca y la letra de los títulos. */
export function temaServicios(d: Pick<DatosServicios, 'color' | 'color2' | 'tipografia'>): Record<string, string> {
  const oro = acentoLegible(d.color), frio = d.color2 ? acentoLegible(d.color2) : oro
  const serif = { formal: 'var(--font-source-serif)', rustica: 'var(--font-roboto-slab-t)', moderna: 'var(--font-jost)', condensada: 'var(--font-oswald)' }[d.tipografia]
  return { '--gold': oro, '--brass': frio, '--sv-serif': serif }
}
