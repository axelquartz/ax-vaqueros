/* eslint-disable @next/next/no-img-element */
/**
 * Bienvenida de un demo publicado: una pantalla con el logo y el nombre del negocio que se desvanece sola en ~2 s (solo CSS: si algo fallara, igual desaparece). Se ve cuando se abre
 * la liga (o se recarga), no en cada página; con "reducir movimiento" no se muestra. Es el primer segundo de la experiencia: que se sienta hecho a la medida.
 */
export type ColoresBienvenida = { fondo: string; tinta: string; acento: string }

export function Bienvenida({ nombre, logo, colores }: { nombre: string; logo?: string; colores?: ColoresBienvenida }) {
  return (
    <div aria-hidden className="bienvenida fixed inset-0 z-[100] flex flex-col items-center justify-center gap-6 px-8 text-center" style={{ background: colores?.fondo ?? 'var(--bg-base)', color: colores?.tinta }}>
      {logo && <img src={logo} alt="" className="bv-1 h-24 w-auto max-w-[62vw] object-contain" />}
      <span className="bv-linea h-px w-28" style={{ background: colores?.acento ?? 'var(--brand)' }} />
      <p className="bv-2 font-display text-xl font-semibold uppercase tracking-[0.28em] sm:text-2xl" style={{ color: colores?.tinta ?? 'var(--text)' }}>{nombre}</p>
    </div>
  )
}
