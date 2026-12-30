import { jost, manrope, oswald, robotoSlab, sourceSerif } from '@/tienda-muestra/fuente'
import { CSS } from './estilos'
import { temaServicios } from './tema'
import type { DatosServicios } from './tipos'

/** Fuentes, colores de la marca y estilos de la página de servicios; oculta la cinta de recorridos del demo de restaurante. */
export function Envoltura({ d, children }: { d: Pick<DatosServicios, 'color' | 'color2' | 'tipografia'>; children: React.ReactNode }) {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: `[data-demo-banner]{display:none}html{scroll-behavior:smooth;scroll-padding-top:90px;background:#0d0e0f}body{background:#0d0e0f}@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}}${CSS}` }} />
      <div style={temaServicios(d) as React.CSSProperties} className={`${sourceSerif.variable} ${manrope.variable} ${jost.variable} ${robotoSlab.variable} ${oswald.variable}`}>{children}</div>
    </>
  )
}
