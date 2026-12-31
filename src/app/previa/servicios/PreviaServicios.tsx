'use client'

import { useEffect, useState } from 'react'
import { datosDeServicios } from '@/lib/serviciosPaquete'
import { serviciosDeHash } from '@/lib/previaDemo'
import type { PaqueteServicios } from '@/lib/demoPaquete'
import { Envoltura } from '@/servicios-muestra/Envoltura'
import { PaginaServicios } from '@/servicios-muestra/PaginaServicios'

export function PreviaServicios() {
  const [p, setP] = useState<PaqueteServicios | 'error' | null>(null)
  useEffect(() => {
    let vivo = true
    serviciosDeHash(window.location.hash).then(t => { if (vivo) setP(t ?? 'error') })
    return () => { vivo = false }
  }, [])
  if (p === null) return <p className="p-8 text-center text-sm text-muted">Armando la vista previa…</p>
  if (p === 'error') return <p role="alert" className="p-8 text-center text-sm text-muted">Esta vista previa no es válida o está incompleta. Ábrela otra vez desde AxOps.</p>
  const datos = datosDeServicios(p)
  return (
    <Envoltura d={datos}>
      <div role="note" style={{ background: '#fde9b8', color: '#2b2418', fontSize: 12, padding: '8px 16px', textAlign: 'center' }}><strong>Vista previa</strong> · tema {p.tema ?? 'carbon'} · No está publicada: solo la ves tú, en tu navegador.</div>
      <PaginaServicios x={datos} />
    </Envoltura>
  )
}
