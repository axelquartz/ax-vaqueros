'use client'

import { useEffect } from 'react'

/** Marca en <html> si la página ya se desplazó (data-scrolled="1"): el encabezado gana sombra y fondo. Un solo oyente pasivo, sin re-renderizar nada. */
export function ScrollEstado() {
  useEffect(() => {
    const el = document.documentElement
    let ocupado = false
    const ver = () => { ocupado = false; el.dataset.scrolled = window.scrollY > 24 ? '1' : '0' }
    const alDesplazar = () => { if (!ocupado) { ocupado = true; requestAnimationFrame(ver) } }
    ver()
    window.addEventListener('scroll', alDesplazar, { passive: true })
    return () => { window.removeEventListener('scroll', alDesplazar); delete el.dataset.scrolled }
  }, [])
  return null
}
