import { IS_DEMO } from '@/lib/demo'

/** Prefijo de las fotos de muestra generadas con IA (public/images/muestra) */
export const SAMPLE_PHOTO_PREFIX = '/images/muestra/'

/**
 * Etiqueta discreta "Foto de muestra" en la esquina de una foto de muestra (solo en el demo).
 * Las fotos reales (cualquier otra ruta) no llevan etiqueta. Va dentro de un contenedor `relative`.
 */
export function SampleTag({ src, label = 'Foto de muestra', className = '' }: { src?: string | null; label?: string; className?: string }) {
  if (!IS_DEMO || !src?.startsWith(SAMPLE_PHOTO_PREFIX)) return null
  return (
    <span
      className={`pointer-events-none absolute bottom-1.5 left-1.5 rounded bg-black/55 px-1.5 py-0.5 text-[10px] leading-none text-white/80 backdrop-blur-sm ${className}`}
    >
      {label}
    </span>
  )
}
