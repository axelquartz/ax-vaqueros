'use client'

import Link from 'next/link'
import type { ReactNode } from 'react'
import { useNegocio } from '@/lib/demoCliente'

/** Enlace al inicio con el nombre del negocio (en el demo de un prospecto, el suyo; si no, Vaquero's). */
export function InicioLink({ children, className }: { children: ReactNode; className?: string }) {
  const negocio = useNegocio()
  return <Link href="/" aria-label={`${negocio.demo ? negocio.name : "Vaquero's"} — Inicio`} className={className}>{children}</Link>
}
