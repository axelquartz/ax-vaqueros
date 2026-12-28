'use client'

import { useDemo } from '@/lib/demoCliente'

/** Etiqueta chica "Ejemplo" junto al precio de un platillo simulado. */
export function EtiquetaEjemplo() {
  const demo = useDemo()
  if (!demo?.simulado?.menu) return null
  return <span className="ml-2 rounded bg-warning/15 px-1.5 py-0.5 align-middle font-sans text-[10px] font-semibold uppercase leading-none tracking-wide text-warning">Ejemplo</span>
}
