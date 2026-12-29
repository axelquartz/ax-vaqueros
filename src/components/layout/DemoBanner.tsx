import Link from 'next/link'
import { IS_DEMO } from '@/lib/demo'
import { DEMO_SKIN } from '@/lib/basePath'
import { GIROS } from '@/lib/giros'
import { DemoCta } from '@/components/layout/DemoCta'

/**
 * Cinta del demo, delgada (una sola línea): recorridos de prueba (Cliente, Panel, Repartidor) y, en el demo de un prospecto, el botón de empezar; en los demos de giro,
 * el selector de giro. El aviso de "todo es simulado" ya no va aquí: vive en un solo aviso corto y cerrable (AnnouncementBanner).
 */
export function DemoBanner({ giros = true, cta = false }: { giros?: boolean; cta?: boolean } = {}) {
  if (!IS_DEMO) return null
  const actual = DEMO_SKIN || 'vaquero'
  return (
    <div role="note" data-demo-banner className="bg-brand/15 border-b border-brand/30 text-foreground text-[11px] leading-none px-3 py-1 flex items-center justify-between gap-x-3 gap-y-1 min-h-7">
      <div className="flex items-center gap-x-3 min-w-0">
        <strong className="shrink-0">Demo</strong>
        <nav aria-label="Recorridos del demo" className="flex gap-x-2.5 font-medium text-secondary">
          <Link href="/" className="underline underline-offset-2">Cliente</Link>
          <Link href="/admin" className="underline underline-offset-2">Panel</Link>
          <Link href="/repartidor" className="underline underline-offset-2">Repartidor</Link>
        </nav>
        {/* Enlaces completos (<a>): cada giro es una compilación distinta, no una página de ésta. En el demo de un prospecto no se muestra: ese demo abre en su giro. */}
        {giros && <nav aria-label="Giros del demo" className="hidden sm:flex gap-x-2 items-center">
          <span className="text-secondary">Giro:</span>
          {GIROS.filter(g => !('soloLiga' in g)).map(g => (
            <a key={g.id} href={g.ruta} aria-current={g.id === actual ? 'true' : undefined}
              className={g.id === actual ? 'font-semibold text-foreground' : 'underline underline-offset-2 text-secondary'}>
              {g.nombre}
            </a>
          ))}
        </nav>}
      </div>
      {/* Solo en el demo publicado de un prospecto: el paso siguiente a un clic */}
      {cta && <DemoCta />}
    </div>
  )
}
