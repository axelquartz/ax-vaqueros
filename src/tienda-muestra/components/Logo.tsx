/**
 * Logo de Ax Joyas (marca inventada), de casa de joyería antigua: un sello circular de doble filete con el monograma "AJ" en serif clásica, y el nombre en
 * versalitas muy espaciadas. Todo es trazo fino y usa el color del texto, así sirve en fondo claro y oscuro (en el pie se usa en claro sobre el fondo oscuro).
 */
export function Logo({ grande = false, claro = false, className = '' }: { grande?: boolean; claro?: boolean; className?: string }) {
  return (
    <span role="img" aria-label="Ax Joyas" className={`inline-flex items-center ${grande ? 'flex-col gap-5' : 'gap-3.5'} ${claro ? 'text-inverse' : 'text-foreground'} ${className}`}>
      <svg viewBox="0 0 48 48" aria-hidden className={grande ? 'h-20 w-20' : 'h-9 w-9 sm:h-11 sm:w-11'} fill="none" stroke="currentColor">
        <circle cx="24" cy="24" r="22.5" strokeWidth={grande ? 0.9 : 1.1} />
        <circle cx="24" cy="24" r="19.2" strokeWidth={0.5} opacity=".6" />
        <path d="M24 1.5v3M24 44.5v3M1.5 24h3M44.5 24h3" strokeWidth={0.7} opacity=".7" />
        <text x="24" y="30.4" textAnchor="middle" fill="currentColor" stroke="none" fontSize="19" fontWeight="500" letterSpacing="-0.4" style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}>AJ</text>
      </svg>
      <span aria-hidden className={`flex flex-col ${grande ? 'items-center gap-2' : 'items-start gap-1'}`}>
        <span className={`font-display uppercase leading-none ${grande ? 'pl-[0.42em] text-[2.1rem] tracking-[0.42em]' : 'text-[0.9rem] tracking-[0.3em] sm:text-[1.2rem] sm:tracking-[0.34em]'}`} style={{ fontWeight: 500, textTransform: 'uppercase' }}>Ax Joyas</span>
        <span className={`font-sans font-semibold uppercase leading-none ${claro ? 'text-inverse/60' : 'text-secondary'} ${grande ? 'pl-[0.5em] text-[10px] tracking-[0.5em]' : 'hidden text-[8.5px] tracking-[0.46em] sm:block'}`}>Joyería artesanal</span>
      </span>
    </span>
  )
}
