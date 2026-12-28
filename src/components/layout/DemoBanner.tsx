import Link from 'next/link'
import { IS_DEMO } from '@/lib/demo'
import { DEMO_SKIN } from '@/lib/basePath'
import { GIROS } from '@/lib/giros'
import { DemoCta } from '@/components/layout/DemoCta'

/** Cinta del demo: avisa que todo es simulado, da acceso directo a los tres recorridos y deja cambiar de giro */
export function DemoBanner({ giros = true, cta = false }: { giros?: boolean; cta?: boolean } = {}) {
  if (!IS_DEMO) return null
  const actual = DEMO_SKIN || 'vaquero'
  return (
    <div role="note" className="bg-brand/15 border-b border-brand/30 text-foreground text-xs px-4 py-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
      <strong>Demo</strong>
      <span className="text-secondary">Todo es simulado: no se cobra ni se guarda nada fuera de tu navegador.</span>
      <nav aria-label="Recorridos del demo" className="flex gap-3 font-medium">
        <Link href="/" className="underline underline-offset-2">Cliente</Link>
        <Link href="/admin" className="underline underline-offset-2">Panel</Link>
        <Link href="/repartidor" className="underline underline-offset-2">Repartidor</Link>
      </nav>
      {/* Enlaces completos (<a>): cada giro es una compilación distinta, no una página de ésta. En el demo de un prospecto no se muestra: ese demo abre en su giro. */}
      {giros && <nav aria-label="Giros del demo" className="flex gap-2 items-center">
        <span className="text-secondary">Giro:</span>
        {GIROS.filter(g => !('soloLiga' in g)).map(g => (
          <a key={g.id} href={g.ruta} aria-current={g.id === actual ? 'true' : undefined}
            className={g.id === actual ? 'font-semibold text-foreground' : 'underline underline-offset-2 text-secondary'}>
            {g.nombre}
          </a>
        ))}
      </nav>}
      {/* Solo en el demo publicado de un prospecto: el paso siguiente a un clic */}
      {cta && <DemoCta />}
    </div>
  )
}
