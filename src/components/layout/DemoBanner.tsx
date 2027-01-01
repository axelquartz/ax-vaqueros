import { Suspense } from 'react'
import { IS_DEMO } from '@/lib/demo'
import { DEMO_SKIN } from '@/lib/basePath'
import { GIROS } from '@/lib/giros'
import { DemoCta } from '@/components/layout/DemoCta'
import { RecorridosDemo } from '@/components/layout/RecorridosDemo'

/**
 * Cinta del demo, delgada (una sola línea): recorridos de prueba (Cliente, Panel, Repartidor) y, en el demo de un prospecto, el botón de empezar; en los demos de giro,
 * el selector de giro. El aviso de "todo es simulado" ya no va aquí: vive en un solo aviso corto y cerrable (AnnouncementBanner).
 */
export function DemoBanner({ giros = true, cta = false }: { giros?: boolean; cta?: boolean } = {}) {
  if (!IS_DEMO) return null
  const actual = DEMO_SKIN || 'vaquero'
  return (
    <>
    {/* Transición suave entre páginas del demo (los navegadores que no la soportan simplemente cambian de página) */}
    <style>{'@view-transition{navigation:auto}::view-transition-old(root),::view-transition-new(root){animation-duration:.32s}@media (prefers-reduced-motion:reduce){@view-transition{navigation:none}}'}</style>
    <div role="note" data-demo-banner className="bg-brand/15 border-b border-brand/30 text-foreground text-[11px] leading-none px-3 py-1.5 flex items-center justify-between gap-x-3 gap-y-1 min-h-11">
      <div className="flex items-center gap-x-3 min-w-0">
        <strong className="shrink-0 rounded bg-foreground px-1.5 py-1 text-[10px] uppercase leading-none tracking-[0.16em] text-background">Demo</strong>
        {/* usePathname() necesita Suspense en las páginas que se generan de antemano */}
        <Suspense fallback={<span className="inline-block h-8 w-56" aria-hidden />}><RecorridosDemo /></Suspense>
        {/* Enlaces completos (<a>): cada giro es una compilación distinta, no una página de ésta. En el demo de un prospecto no se muestra: ese demo abre en su giro. */}
        {giros && <nav aria-label="Giros del demo" className="hidden sm:flex gap-x-2 items-center">
          <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-secondary">Giro</span>
          {GIROS.filter(g => !('soloLiga' in g)).map(g => (
            <a key={g.id} href={g.ruta} aria-current={g.id === actual ? 'true' : undefined}
              className={g.id === actual ? 'rounded-full bg-foreground px-2.5 py-1 text-xs font-semibold text-background' : 'rounded-full px-2.5 py-1 text-xs text-secondary hover:bg-overlay hover:text-foreground'}>
              {g.nombre}
            </a>
          ))}
        </nav>}
      </div>
      {/* Solo en el demo publicado de un prospecto: el paso siguiente a un clic */}
      {cta && <DemoCta />}
    </div>
    </>
  )
}
