import type { ReactNode } from 'react'
import { cookies } from 'next/headers'
import { cssDeMarca } from '@/lib/brand'
import { DemoProvider } from '@/lib/demoCliente'
import { COOKIE_DEMO, claveValida, leerPaquete } from '@/lib/demoPaquete'

/**
 * Solo en el sitio de demos (se usa únicamente con IS_DEMO): si el visitante abrió /d/<clave>, aplica la marca de ese prospecto
 * (color, logo, nombre, historia, datos y fotos) a todo el sitio. Sin clave válida se ve el demo original de Vaquero's.
 * Debe renderizarse dentro de <Suspense>: lee la cookie de la visita.
 */
export async function DemoShell({ children }: { children: ReactNode }) {
  const clave = (await cookies()).get(COOKIE_DEMO)?.value
  const lectura = claveValida(clave) ? await leerPaquete(clave) : null
  if (!lectura || lectura.estado !== 'ok') return <>{children}</>
  const css = cssDeMarca({ color: lectura.paquete.color })
  return (
    <>
      {css && <style dangerouslySetInnerHTML={{ __html: css }} />}
      <DemoProvider paquete={lectura.paquete}>{children}</DemoProvider>
    </>
  )
}
