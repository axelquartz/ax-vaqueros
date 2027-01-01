import type { ReactNode } from 'react'
import { cookies } from 'next/headers'
import { connection } from 'next/server'
import { cssDeMarca } from '@/lib/brand'
import { cssDeEstilo } from '@/lib/estilos'
import { DemoProvider } from '@/lib/demoCliente'
import { COOKIE_DEMO, claveValida, leerPaquete, logoDelPaquete } from '@/lib/demoPaquete'
import { DemoBanner } from '@/components/layout/DemoBanner'
import { Bienvenida } from '@/components/layout/Bienvenida'

/**
 * Solo en el sitio de demos (se usa únicamente con IS_DEMO): si el visitante abrió /d/<clave>, aplica la marca de ese prospecto
 * (color, logo, nombre, historia, datos y fotos) a todo el sitio, en cualquiera de los giros. Sin clave válida se ve el demo
 * genérico del giro. También pinta la cinta del demo: con un demo de prospecto abierto no lleva el selector de giro.
 * Debe renderizarse dentro de <Suspense>: lee la cookie de la visita.
 */
/** Encabezado compacto en los demos de prospecto: logo de 32 px en celular y 40 px en pantallas anchas, para dejar el espacio al menú. */
const ENCABEZADO_DEMO = ':root{--alto-encabezado:3.25rem}@media (min-width:640px){:root{--alto-encabezado:3.75rem}}'

export async function DemoShell({ children }: { children: ReactNode }) {
  const clave = (await cookies()).get(COOKIE_DEMO)?.value
  await connection() // a partir de aquí todo es de la visita (leer la hora, consultar la base)
  const lectura = claveValida(clave) ? await leerPaquete(clave) : null
  if (!lectura || lectura.estado !== 'ok') return <><DemoBanner />{children}</>
  const { color, estilo, perfil } = lectura.paquete
  const css = (estilo ? cssDeEstilo(color, estilo, ':root', perfil) : (cssDeMarca({ color }) ?? '')) + ENCABEZADO_DEMO
  return (
    <>
      <DemoBanner giros={false} cta />
      {lectura.paquete.vence && <Bienvenida nombre={lectura.paquete.nombre} logo={(() => { const l = logoDelPaquete(lectura.paquete); return l && l.length < 120_000 ? l : undefined })()} />}
      {css && <style dangerouslySetInnerHTML={{ __html: css }} />}
      <DemoProvider paquete={lectura.paquete}>{children}</DemoProvider>
    </>
  )
}
