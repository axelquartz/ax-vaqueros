import { InicioLink } from '@/components/layout/InicioLink'
import { Logo } from '@/components/brand/Logo'
import { SiteNav } from '@/components/layout/SiteNav'

/** Barra superior fija del sitio del cliente; `status` es un extra opcional (p. ej. Abierto/Cerrado) */
export function SiteHeader({ status }: { status?: React.ReactNode }) {
  return (
    <header className="sticky top-0 z-30 bg-background/90 backdrop-blur-md border-b border-border">
      <div className="max-w-[90vw] mx-auto px-4 h-[var(--alto-encabezado,3.5rem)] flex items-center justify-between gap-2">
        <InicioLink className="shrink-0">
          <Logo variant="small" className="h-8 sm:hidden" demoClassName="h-11 max-w-[4.25rem] sm:hidden" />
          <Logo variant="long" className="hidden sm:block h-6" demoClassName="hidden sm:block h-[4.25rem] max-w-[18rem]" />
        </InicioLink>
        <div className="flex items-center gap-1 sm:gap-4 min-w-0">
          {status}
          <SiteNav />
        </div>
      </div>
    </header>
  )
}
