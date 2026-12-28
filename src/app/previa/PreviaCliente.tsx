'use client'

import { useEffect, useState } from 'react'
import MenuPage from '@/app/page'
import { DemoProvider } from '@/lib/demoCliente'
import { cssDeMarca } from '@/lib/brand'
import { cssDeEstilo } from '@/lib/estilos'
import { paqueteDeHash } from '@/lib/previaDemo'
import type { PaqueteDemo } from '@/lib/demoPaquete'

type Estado = { tipo: 'cargando' } | { tipo: 'error' } | { tipo: 'ok'; paquete: PaqueteDemo }

export function PreviaCliente() {
  const [estado, setEstado] = useState<Estado>({ tipo: 'cargando' })
  useEffect(() => {
    let vivo = true
    paqueteDeHash(window.location.hash).then(p => { if (vivo) setEstado(p ? { tipo: 'ok', paquete: { ...p, previa: true } } : { tipo: 'error' }) })
    return () => { vivo = false }
  }, [])

  if (estado.tipo === 'cargando') return <p className="p-8 text-center text-sm text-muted">Armando la vista previa…</p>
  if (estado.tipo === 'error') return <p role="alert" className="p-8 text-center text-sm text-muted">Esta vista previa no es válida o está incompleta. Ábrela otra vez desde AxOps.</p>
  const { paquete } = estado
  const css = paquete.estilo ? cssDeEstilo(paquete.color, paquete.estilo, ':root', paquete.perfil) : (cssDeMarca({ color: paquete.color }) ?? '')
  return (
    <>
      {css && <style dangerouslySetInnerHTML={{ __html: css + ':root{--alto-encabezado:3.25rem}@media (min-width:640px){:root{--alto-encabezado:3.75rem}}nav[aria-label="Giros del demo"]{display:none}' }} />}
      <div role="note" className="bg-warning/15 border-b border-warning/40 text-foreground text-xs px-4 py-2 text-center">
        <strong>Vista previa</strong> · {paquete.estilo ? `estilo ${paquete.estilo}` : 'sin estilo claro'} · No está publicada: solo la ves tú, en tu navegador.
      </div>
      <DemoProvider paquete={paquete}><MenuPage /></DemoProvider>
    </>
  )
}
