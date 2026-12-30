'use client'

import { useEffect, useState } from 'react'
import { useFavoritos } from '@/tienda-muestra/FavoritosContext'

const Corazon = ({ lleno }: { lleno: boolean }) => (
  <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5" fill={lleno ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={1.5} strokeLinejoin="round">
    <path d="M12 20.5s-7.5-4.6-9.2-9.3C1.6 7.9 3.6 5 6.6 5c2 0 3.7 1.1 5.4 3.2C13.7 6.1 15.4 5 17.4 5c3 0 5 2.9 3.8 6.2-1.7 4.7-9.2 9.3-9.2 9.3Z" />
  </svg>
)

/**
 * Corazón para guardar una pieza en favoritos. `tarjeta`: círculo sobre la foto (no va dentro del enlace de la tarjeta); `ficha`: botón con texto.
 * Anuncia su estado con aria-pressed y cambia de nombre accesible según esté guardada o no. Mide al menos 44 px.
 */
export function BotonFavorito({ piezaId, nombre, variante = 'tarjeta', className = '' }: { piezaId: string; nombre: string; variante?: 'tarjeta' | 'ficha'; className?: string }) {
  const { esFavorito, alternar } = useFavoritos()
  const activo = esFavorito(piezaId)
  // El latido solo ocurre al guardar (no al cargar la página con favoritos ya guardados).
  const [latido, setLatido] = useState(false)
  useEffect(() => { if (!latido) return; const t = window.setTimeout(() => setLatido(false), 500); return () => window.clearTimeout(t) }, [latido])
  const clic = (e: React.MouseEvent) => { e.preventDefault(); e.stopPropagation(); if (!activo) setLatido(true); alternar(piezaId) }
  const etiqueta = activo ? `Quitar ${nombre} de favoritos` : `Guardar ${nombre} en favoritos`

  if (variante === 'ficha') {
    return (
      <button type="button" aria-pressed={activo} aria-label={etiqueta} onClick={clic}
        className={`inline-flex min-h-[44px] items-center gap-2 border border-border-strong px-4 text-xs font-bold uppercase tracking-[0.16em] text-foreground transition-colors duration-300 hover:border-foreground ${className}`}>
        <span className={latido ? 'axj-latido' : ''}><Corazon lleno={activo} /></span>
        {activo ? 'En tus favoritos' : 'Guardar en favoritos'}
      </button>
    )
  }
  return (
    <button type="button" aria-pressed={activo} aria-label={etiqueta} onClick={clic}
      className={`flex h-11 w-11 items-center justify-center rounded-full bg-background/90 text-foreground shadow-sm backdrop-blur transition-[background-color,color,transform] duration-300 hover:bg-foreground hover:text-inverse ${className}`}>
      <span className={latido ? 'axj-latido' : ''}><Corazon lleno={activo} /></span>
    </button>
  )
}
