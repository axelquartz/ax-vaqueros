import { IS_DEMO } from '@/lib/demo'

/** Aviso fijo del demo: el menú y las fotos son de muestra, no los del negocio real */
export function SampleMenuNotice() {
  if (!IS_DEMO) return null
  return (
    <p role="note" className="bg-elevated border-b border-border-subtle text-secondary text-xs sm:text-sm text-center px-4 py-2.5">
      <strong className="text-foreground font-semibold">Menú y fotos de muestra</strong>
      {' · '}Fotos generadas con IA y precios de ejemplo, solo para mostrar cómo se vería tu menú en línea.
    </p>
  )
}
