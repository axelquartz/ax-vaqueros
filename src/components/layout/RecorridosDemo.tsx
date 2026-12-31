'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

/** Los tres recorridos de prueba del demo, con qué se hace en cada uno. */
export const RECORRIDOS = [
  { id: 'cliente', href: '/', nombre: 'Cliente', ayuda: 'Haz un pedido como tu cliente' },
  { id: 'panel', href: '/admin', nombre: 'Panel', ayuda: 'Recibe y atiende los pedidos' },
  { id: 'repartidor', href: '/repartidor', nombre: 'Repartidor', ayuda: 'Entrega los pedidos a domicilio' },
] as const

/** ¿En qué recorrido se está? Todo lo que no es panel ni repartidor (menú, carrito, pedidos) es el recorrido del cliente. */
export const recorridoActual = (ruta: string): (typeof RECORRIDOS)[number]['id'] => (/^\/admin(?:\/|$)/.test(ruta) ? 'panel' : /^\/repartidor(?:\/|$)/.test(ruta) ? 'repartidor' : 'cliente')

/**
 * Selector de recorridos del demo: tres botones grandes, el actual marcado, y debajo una línea que dice qué se hace en ese recorrido.
 * Reemplaza los enlaces subrayados diminutos de antes: se ven y se entienden a la primera.
 */
export function RecorridosDemo() {
  const actual = recorridoActual(usePathname() ?? '/')
  const ayuda = RECORRIDOS.find(r => r.id === actual)!.ayuda
  return (
    <nav aria-label="Recorridos del demo" className="flex min-w-0 items-center gap-2 sm:gap-3">
      <span className="hidden shrink-0 text-[11px] font-semibold uppercase tracking-[0.16em] text-secondary md:inline">Prueba como</span>
      <div role="group" className="inline-flex shrink-0 rounded-full border border-border-strong bg-background/70 p-0.5">
        {RECORRIDOS.map(r => (
          <Link
            key={r.id}
            href={r.href}
            aria-current={r.id === actual ? 'page' : undefined}
            title={r.ayuda}
            className={[
              'inline-flex min-h-8 items-center rounded-full px-3 text-xs font-semibold transition-colors sm:px-4 sm:text-[13px]',
              r.id === actual ? 'bg-brand text-inverse shadow-sm' : 'text-foreground hover:bg-overlay',
            ].join(' ')}
          >
            {r.nombre}
          </Link>
        ))}
      </div>
      <span className="hidden min-w-0 truncate text-xs text-secondary lg:inline">{ayuda}</span>
    </nav>
  )
}
