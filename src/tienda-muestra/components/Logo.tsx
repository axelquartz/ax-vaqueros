/**
 * Logotipo de Ax Joyas (marca inventada), de casa de joyería: solo tipografía. El nombre en versalitas de una didona de alto contraste (Bodoni Moda), con tracking
 * amplio, y debajo un filete fino con la palabra "Joyería". Sin escudo ni símbolo: la sobriedad es el lujo. Usa el color del texto, así sirve sobre fondo claro
 * y, con `claro`, sobre el fondo oscuro del pie.
 */
export function Logo({ grande = false, claro = false, className = '' }: { grande?: boolean; claro?: boolean; className?: string }) {
  const tinta = claro ? 'text-inverse' : 'text-foreground'
  return (
    <span role="img" aria-label="Ax Joyas" className={`inline-flex flex-col items-center ${grande ? 'gap-4' : 'gap-2'} ${tinta} ${className}`}>
      <span aria-hidden className={`block leading-none ${grande ? 'pl-[0.28em] text-[2.05rem] tracking-[0.28em]' : 'pl-[0.24em] text-[1.1rem] tracking-[0.24em] sm:pl-[0.3em] sm:text-[1.55rem] sm:tracking-[0.3em]'}`}
        style={{ fontFamily: 'var(--font-bodoni), Georgia, serif', fontWeight: 500, textTransform: 'uppercase' }}>Ax Joyas</span>
      <span aria-hidden className={`${grande ? 'flex' : 'hidden sm:flex'} items-center ${grande ? 'gap-4' : 'gap-3'}`}>
        <i className={`block h-px ${grande ? 'w-12' : 'w-8'} bg-current opacity-45`} />
        <span className={`font-sans font-semibold uppercase leading-none ${claro ? 'text-inverse/65' : 'text-secondary'} ${grande ? 'pl-[0.5em] text-[10px] tracking-[0.5em]' : 'pl-[0.46em] text-[8.5px] tracking-[0.46em]'}`}>Joyería</span>
        <i className={`block h-px ${grande ? 'w-12' : 'w-8'} bg-current opacity-45`} />
      </span>
    </span>
  )
}
