import { NOMBRE } from '@/lib/negocio'
/* eslint-disable @next/next/no-img-element */
import marcaJson from '@/data/brand.json'
import business from '@/data/business.json'
import type { Marca } from '@/lib/brand'

type LogoProps = {
  /** long: cuerno + "VAQUERO'S" · small: solo el cuerno */
  variant?: 'long' | 'small'
  className?: string
}

const SOURCES = {
  long:  { src: '/images/brand/logo-long.png',  width: 1600, height: 193 },
  small: { src: '/images/brand/logo-small.png', width: 640,  height: 298 },
} as const

const marca = marcaJson as Marca

/** Logo del sitio. Con la capa de marca (src/data/brand.json) muestra el logo del restaurante en ambas variantes. */
export function Logo({ variant = 'long', className = '' }: LogoProps) {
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
