/**
 * Logo provisional de Ax Joyas (marca inventada): un rombo, como una piedra tallada, con una "A" geométrica de trazo fino adentro, y el nombre en letras
 * medias muy espaciadas. Todo es trazo de una sola línea y usa el color del texto, así sirve en fondo claro y oscuro.
 */
export function Logo({ grande = false, className = '' }: { grande?: boolean; className?: string }) {
  return (
    <span role="img" aria-label="Ax Joyas" className={`inline-flex items-center ${grande ? 'gap-5' : 'gap-3'} text-foreground ${className}`}>
      <svg viewBox="0 0 40 40" aria-hidden className={grande ? 'h-14 w-14' : 'h-8 w-8 sm:h-9 sm:w-9'} fill="none" stroke="currentColor" strokeWidth={grande ? 1.2 : 1.5} strokeLinejoin="miter" strokeLinecap="butt">
        <path d="M20 1.5 38.5 20 20 38.5 1.5 20Z" />
        <path d="M12.5 27 20 11l7.5 16" />
        <path d="M15.4 22.2h9.2" />
        <path d="M20 1.5v9.5" opacity=".45" />
      </svg>
      <span aria-hidden className={`font-display font-medium uppercase leading-none ${grande ? 'text-3xl tracking-[0.5em]' : 'text-[0.95rem] tracking-[0.42em] sm:text-[1.15rem]'}`}>Ax Joyas</span>
    </span>
  )
}
