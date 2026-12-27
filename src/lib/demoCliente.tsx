'use client'

import { createContext, useContext, useEffect, useMemo, type ReactNode } from 'react'
import { usePathname } from 'next/navigation'
import business from '@/data/business.json'
import type { PaqueteDemo } from '@/lib/demoPaquete'
import { fijarCatalogoActivo } from '@/lib/catalogoActivo'
import type { MenuData } from '@/types/menu'

/**
 * Marca y datos del demo de un prospecto, disponibles para los componentes del cliente.
 * Fuera del sitio de demos (o sin demo abierto) el contexto está vacío y todo se ve como siempre.
 */
const DemoContext = createContext<PaqueteDemo | null>(null)

export function DemoProvider({ paquete, children }: { paquete: PaqueteDemo; children: ReactNode }) {
  const pathname = usePathname()
  // Navegador: el código que no es un componente (historial y pedidos de ejemplo) lee el menú de aquí; en el servidor no hace nada
  fijarCatalogoActivo((paquete.menu as MenuData | undefined) ?? null)
  // Las páginas ponen el título de Vaquero's; en el demo va el del negocio.
  useEffect(() => {
    const t = setTimeout(() => { document.title = `${paquete.nombre} — Pide en línea (demo)` }, 30)
    return () => clearTimeout(t)
  }, [paquete.nombre, pathname])
  return <DemoContext.Provider value={paquete}>{children}</DemoContext.Provider>
}

export const useDemo = () => useContext(DemoContext)

export interface NegocioVista extends Omit<typeof business, 'social' | 'galleryPhotos'> {
  galleryPhotos?: { src: string; srcSet?: string; width?: number; height?: number; alt: string }[]
  /** true cuando se está viendo el demo de un prospecto */
  demo: boolean
  social: Record<string, string>
  /** Horario en texto libre (solo demo); vacío = no se encontró */
  horarioTexto: string
}

/**
 * Datos del negocio para pantallas y componentes del cliente. En el demo de un prospecto se reemplazan por los suyos
 * (nombre, qué vende, historia, dirección, horario, fotos) y se quitan los de Vaquero's que no le corresponden
 * (teléfono, WhatsApp, redes, reseñas, responsable legal). Lo que no se encontró queda vacío: no se inventa.
 */
export function useNegocio(): NegocioVista {
  const p = useDemo()
  return useMemo<NegocioVista>(() => {
    if (!p) return { ...business, demo: false, social: business.social as Record<string, string>, horarioTexto: '' }
    const fotos = p.fotos.map(f => ({ src: f.url, alt: f.descripcion || `Foto de ${p.nombre}` }))
    return {
      ...business,
      demo: true,
      name: p.nombre,
      tagline: p.ficha.vende,
      description: p.historia,
      seoDescription: '', // el texto SEO de Vaquero's no es del prospecto
      founded: '',
      address: p.ficha.direccion,
      phone: '',
      privacyPhone: '',
      whatsapp: '',
      legalName: p.nombre,
      googleReviewUrl: '',
      social: {},
      gallery: fotos.map(f => f.src),
      galleryPhotos: fotos,
      horarioTexto: p.ficha.horario,
    } as NegocioVista
  }, [p])
}
