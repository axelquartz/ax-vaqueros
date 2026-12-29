'use client'

import { NOMBRE } from '@/lib/negocio'
/* eslint-disable @next/next/no-img-element */
import marcaJson from '@/data/brand.json'
import business from '@/data/business.json'
import type { Marca } from '@/lib/brand'
import { useDemo } from '@/lib/demoCliente'
import { logoDelPaquete, logoEsUrl } from '@/lib/demoPaquete'

type LogoProps = {
  /** long: cuerno + "VAQUERO'S" · small: solo el cuerno */
  variant?: 'long' | 'small'
  className?: string
  /** Clases para el logo de un prospecto en el sitio de demos (su logo suele ser cuadrado, no un rótulo largo como el de Vaquero's). */
  demoClassName?: string
}

const SOURCES = {
  long:  { src: '/images/brand/logo-long.png',  width: 1600, height: 193 },
  small: { src: '/images/brand/logo-small.png', width: 640,  height: 298 },
} as const

const marca = marcaJson as Marca

/** Logo del sitio. Con la capa de marca (src/data/brand.json) muestra el logo del restaurante en ambas variantes. */
export function Logo({ variant = 'long', className = '', demoClassName }: LogoProps) {
  const demo = useDemo()
  // Sitio de demos con un demo abierto: el logo del prospecto (se sirve desde /api/demo/logo)
  if (demo) {
    // Vista previa sin publicar: el logo viaja dentro del paquete (data URL ya validada); un demo publicado lo pide al servidor.
    // Un logo ya subido a Storage se pide directo a su dirección (sin pasar por el servidor); uno incrustado, a /api/demo/logo.
    const propio = logoDelPaquete(demo)
    const src = demo.previa || logoEsUrl(propio) ? propio : '/api/demo/logo'
    return <img src={src} alt={demo.nombre} className={`w-auto select-none object-contain ${demoClassName ?? className}`} draggable={false} />
  }
  if (marca.logo) {
    return (
      <img
        src={marca.logo.src}
        alt={marca.logo.alt || business.name}
        className={`w-auto select-none object-contain ${className}`}
        draggable={false}
      />
    )
  }
  if (marca.logoTexto) {
    return (
      <span className={`inline-flex items-center font-display font-bold uppercase leading-none tracking-wide text-brand select-none ${className}`} aria-label={NOMBRE}>
        {variant === 'small' ? NOMBRE.trim().charAt(0) : NOMBRE}
      </span>
    )
  }
  const { src, width, height } = SOURCES[variant]
  return (
    <img
      src={src}
      width={width}
      height={height}
      alt={NOMBRE}
      className={`w-auto select-none ${className}`}
      draggable={false}
    />
  )
}
