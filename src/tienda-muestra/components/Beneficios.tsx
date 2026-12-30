'use client'

import { useTienda } from '@/tienda-muestra/TiendaContext'

const trazo = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.2, strokeLinecap: 'round', strokeLinejoin: 'round' } as const
/** Íconos de trazo fino, sin relleno, a juego con el resto de la tienda. */
const ICONOS: Record<string, React.ReactNode> = {
  envio: <svg viewBox="0 0 32 32" aria-hidden className="h-8 w-8" {...trazo}><path d="M3 9h16v13H3zM19 13h5l4 4v5h-9z" /><circle cx="9" cy="23.5" r="2.5" /><circle cx="23" cy="23.5" r="2.5" /></svg>,
  regalo: <svg viewBox="0 0 32 32" aria-hidden className="h-8 w-8" {...trazo}><rect x="4" y="12" width="24" height="16" /><path d="M4 17h24M16 12v16M16 12c-2-5-8-5-8-1.5S13 12 16 12Zm0 0c2-5 8-5 8-1.5S19 12 16 12Z" /></svg>,
  empaque: <svg viewBox="0 0 32 32" aria-hidden className="h-8 w-8" {...trazo}><path d="M5 11 16 5l11 6v12L16 29 5 23z" /><path d="M5 11l11 6 11-6M16 17v12" /></svg>,
  cambio: <svg viewBox="0 0 32 32" aria-hidden className="h-8 w-8" {...trazo}><path d="M6 12a10 10 0 0 1 17-4l3 3M26 20a10 10 0 0 1-17 4l-3-3" /><path d="M26 5v6h-6M6 27v-6h6" /></svg>,
}

/** Lo que ofrece la tienda (envío, regalo, empaque, cambios). Sin beneficios en la marca (tiendas de prospectos sin esos datos), no se muestra nada. */
export function Beneficios({ compacto = false, className = '' }: { compacto?: boolean; className?: string }) {
  const { marca } = useTienda()
  const lista = marca.beneficios
  if (!lista?.length) return null
  if (compacto) {
    return (
      <ul aria-label="Beneficios de comprar aquí" className={`grid grid-cols-1 gap-x-8 gap-y-3 border-t border-border pt-6 sm:grid-cols-2 ${className}`}>
        {lista.map(b => (
          <li key={b.titulo} className="flex items-start gap-3 text-foreground">
            <span className="mt-0.5 shrink-0 text-foreground [&_svg]:h-6 [&_svg]:w-6">{ICONOS[b.icono]}</span>
            <span className="text-sm"><span className="block font-semibold">{b.titulo}</span><span className="block text-xs leading-relaxed text-secondary">{b.texto}</span></span>
          </li>
        ))}
      </ul>
    )
  }
  return (
    <ul aria-label="Beneficios de comprar aquí" className={`grid grid-cols-1 gap-y-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-x-10 ${className}`}>
      {lista.map(b => (
        <li key={b.titulo} className="flex flex-col items-center text-center text-foreground">
          {ICONOS[b.icono]}
          <h3 className="font-display mt-5 text-2xl leading-none">{b.titulo}</h3>
          <p className="mt-3 max-w-[16rem] text-sm leading-relaxed text-secondary">{b.texto}</p>
        </li>
      ))}
    </ul>
  )
}
