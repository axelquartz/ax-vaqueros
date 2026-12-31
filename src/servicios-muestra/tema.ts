import { contraste, mezclar } from '@/lib/brand'
import type { DatosServicios } from './tipos'

const FONDOS = { carbon: '#0d0e0f', marfil: '#f6f2ea', medianoche: '#0a1220' } as const
/** El color de la marca sobre el fondo del tema: si no se lee (contraste menor a 4.5), se aclara hacia el blanco (fondo oscuro) o se oscurece (marfil) hasta que se lea. */
export function acentoLegible(color: string, tema: keyof typeof FONDOS = 'carbon'): string {
  const fondo = FONDOS[tema], signo = tema === 'marfil' ? -1 : 1
  let c = color
  for (let t = 0; t <= 1 && contraste(c, fondo) < 4.5; t += 0.1) c = mezclar(color, signo * t)
  return c
}
/** Variables CSS de la página: los dos acentos de la marca y la letra de los títulos. */
export function temaServicios(d: Pick<DatosServicios, 'color' | 'color2' | 'tipografia' | 'tema'>): Record<string, string> {
  const tema = d.tema ?? 'carbon', oro = acentoLegible(d.color, tema), frio = d.color2 ? acentoLegible(d.color2, tema) : oro
  const serif = { formal: 'var(--font-source-serif)', rustica: 'var(--font-roboto-slab-t)', moderna: 'var(--font-jost)', condensada: 'var(--font-oswald)' }[d.tipografia]
  return { '--gold': oro, '--brass': frio, '--sv-serif': serif }
}
