import { InicioLink } from '@/components/layout/InicioLink'
import { Logo } from '@/components/brand/Logo'
import { SiteNav } from '@/components/layout/SiteNav'
import { ScrollEstado } from '@/components/layout/ScrollEstado'

/** Barra superior fija del sitio del cliente; `status` es un extra opcional (p. ej. Abierto/Cerrado) */
export function SiteHeader({ status }: { status?: React.ReactNode }) {
  return (
    <header className="enc-sticky sticky top-0 z-30 bg-background/90 backdrop-blur-md border-b border-border">
      <ScrollEstado />
      <div className="max-w-[90vw] mx-auto px-4 h-[var(--alto-encabezado,3.5rem)] flex items-center justify-between gap-2">
        <InicioLink className="shrink-0">
          <Logo variant="small" className="h-8 sm:hidden" demoClassName="h-8 max-w-[3.5rem] sm:hidden" />
          <Logo variant="long" className="hidden sm:block h-6" demoClassName="hidden sm:block h-10 max-w-[11rem]" />
        </InicioLink>
        <div className="flex items-center gap-1 sm:gap-4 min-w-0">
          {status}
          <SiteNav />
        </div>
      </div>
    </header>
  )
}
