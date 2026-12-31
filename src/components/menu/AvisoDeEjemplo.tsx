'use client'

import { useDemo } from '@/lib/demoCliente'

/** Etiqueta chica "Ejemplo" junto al precio de un platillo simulado. */
export function EtiquetaEjemplo() {
  const demo = useDemo()
  if (!demo?.simulado?.menu) return null
  return <span className="ml-2.5 rounded-full border border-border-strong px-2 py-1 align-middle font-sans text-[9px] font-semibold uppercase leading-none tracking-[0.16em] text-muted">Ejemplo</span>
}
