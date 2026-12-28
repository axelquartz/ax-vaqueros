'use client'

import { useDemo } from '@/lib/demoCliente'

/**
 * Aviso de que el menú del demo es SIMULADO: no se encontró el menú real del negocio y se muestran platillos y precios de ejemplo.
 * Igual que la etiqueta "Foto de muestra": para que quien ve el demo no crea que se inventó su carta.
 */
export function AvisoDeEjemplo() {
  const demo = useDemo()
  if (!demo?.simulado?.menu) return null
  return (
    <p role="note" className="mx-auto mt-3 w-full max-w-[90vw] rounded-[var(--radius-lg)] border border-warning/50 bg-warning/10 px-4 py-2.5 text-center text-xs text-foreground sm:text-sm">
      <strong>Menú de ejemplo.</strong> Los platillos, precios y fotos son ilustrativos: no son los reales de {demo.nombre}. Con su menú verdadero queda listo.
    </p>
  )
}

/** Etiqueta chica "Ejemplo" junto al precio de un platillo simulado. */
export function EtiquetaEjemplo() {
  const demo = useDemo()
  if (!demo?.simulado?.menu) return null
  return <span className="ml-2 rounded bg-warning/15 px-1.5 py-0.5 align-middle font-sans text-[10px] font-semibold uppercase leading-none tracking-wide text-warning">Ejemplo</span>
}
