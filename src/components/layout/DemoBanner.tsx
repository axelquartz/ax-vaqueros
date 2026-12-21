import Link from 'next/link'
import { IS_DEMO } from '@/lib/demo'

/** Cinta del demo: avisa que todo es simulado y da acceso directo a los tres recorridos */
export function DemoBanner() {
  if (!IS_DEMO) return null
  return (
    <div role="note" className="bg-brand/15 border-b border-brand/30 text-foreground text-xs px-4 py-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
      <strong>Demo</strong>
      <span className="text-secondary">Todo es simulado: no se cobra ni se guarda nada fuera de tu navegador.</span>
      <nav aria-label="Recorridos del demo" className="flex gap-3 font-medium">
        <Link href="/" className="underline underline-offset-2">Cliente</Link>
        <Link href="/admin" className="underline underline-offset-2">Panel</Link>
        <Link href="/repartidor" className="underline underline-offset-2">Repartidor</Link>
      </nav>
    </div>
  )
}
