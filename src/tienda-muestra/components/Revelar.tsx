'use client'

import { useEffect, useRef, type ReactNode } from 'react'

/**
 * Aparece suave al llegar a la pantalla. Lo que ya está a la vista al cargar no se oculta nunca (sin parpadeo), y con "reducir movimiento" no hace nada.
 * Manipula el atributo directamente (no estado) para no provocar renders.
 */
export function Revelar({ children, className = '', retraso = 0 }: { children: ReactNode; className?: string; retraso?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return
    el.dataset.oculto = 'true'
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.dataset.oculto = 'false'; io.disconnect() } }, { threshold: 0.1 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return <div ref={ref} className={`axj-reveal ${className}`} style={{ transitionDelay: `${retraso}ms` }}>{children}</div>
}
