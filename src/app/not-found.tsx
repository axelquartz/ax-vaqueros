import { NOMBRE } from '@/lib/negocio'
import Link from 'next/link'

export const metadata = { title: `Página no encontrada — ${NOMBRE}`, robots: { index: false } }

export default function NotFound() {
  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-12">
      <div className="text-center space-y-4 max-w-sm">
        <p className="font-display text-6xl font-bold text-brand-ink leading-none">404</p>
        <h1 className="font-display text-[1.625rem] font-bold leading-none text-foreground">Esta página no existe</h1>
        <p className="text-muted text-sm">Puede que el enlace haya cambiado. Vuelve al menú y pide tus alitas.</p>
        <Link href="/" className="inline-flex items-center justify-center min-h-12 px-6 rounded-xl bg-brand text-background font-semibold text-sm">
          Ir al menú
        </Link>
      </div>
    </main>
  )
}
