'use client'

import { useEffect, useState } from 'react'
import { datosDeTienda } from '@/lib/tiendaPaquete'
import { tiendaDeHash } from '@/lib/previaDemo'
import type { PaqueteTienda } from '@/lib/demoPaquete'
import { InicioTiendaVista } from '@/tienda-muestra/InicioTienda'
import { MarcoTienda } from '@/tienda-muestra/MarcoTienda'

const NOMBRE = { beige: 'Beige', blanco: 'Blanco', negro: 'Negro' } as const

export function PreviaTienda() {
  const [p, setP] = useState<PaqueteTienda | 'error' | null>(null)
  useEffect(() => {
    let vivo = true
    tiendaDeHash(window.location.hash).then(t => { if (vivo) setP(t ?? 'error') })
    return () => { vivo = false }
  }, [])
  if (p === null) return <p className="p-8 text-center text-sm text-muted">Armando la vista previa…</p>
  if (p === 'error') return <p role="alert" className="p-8 text-center text-sm text-muted">Esta vista previa no es válida o está incompleta. Ábrela otra vez desde AxOps.</p>
  const datos = datosDeTienda('previa', p)
  return (
    <>
      <div role="note" className="border-b border-black/10 bg-amber-100 px-4 py-2 text-center text-xs text-neutral-900">
        <strong>Vista previa</strong> · fondo {NOMBRE[p.fondo ?? 'beige']} · No está publicada: solo la ves tú, en tu navegador. Los enlaces internos no funcionan aquí.
      </div>
      <MarcoTienda paquete={p} datos={datos}><InicioTiendaVista paquete={p} datos={datos} /></MarcoTienda>
    </>
  )
}
