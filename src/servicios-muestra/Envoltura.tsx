import { jost, manrope, oswald, robotoSlab, sourceSerif } from '@/tienda-muestra/fuente'
import { CSS } from './estilos'
import type { DatosServicios } from './tipos'

/** Fuentes, colores de la marca y estilos de la página de servicios; oculta la cinta de recorridos del demo de restaurante. */
const FONDO_TEMA = { carbon: '#0d0e0f', marfil: '#f6f2ea', medianoche: '#0a1220' } as const

export function Envoltura({ d, children }: { d: Pick<DatosServicios, 'color' | 'color2' | 'tipografia' | 'tema'>; children: React.ReactNode }) {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: `[data-demo-banner]{display:none}html{scroll-behavior:smooth;scroll-padding-top:90px;background:${FONDO_TEMA[d.tema ?? 'carbon']}}body{background:${FONDO_TEMA[d.tema ?? 'carbon']}}@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}}${CSS}` }} />
      <div className={`${sourceSerif.variable} ${manrope.variable} ${jost.variable} ${robotoSlab.variable} ${oswald.variable}`}>{children}</div>
    </>
  )
}
