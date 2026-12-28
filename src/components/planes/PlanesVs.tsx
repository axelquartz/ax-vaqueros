'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { useCatalogo } from '@/hooks/useCatalogo'
import { useDemo } from '@/lib/demoCliente'
import { logoDelPaquete } from '@/lib/demoPaquete'
import { muestraDeMenu } from '@/lib/destacados'
import { marcaEjemplo, slugDeNombre } from '@/lib/marcaEjemplo'
import { URL_PLANES, urlEmpezar } from '@/lib/empezar'
import { MiniTienda } from '@/components/planes/MiniTienda'
import type { Product } from '@/types/menu'

/** Etiqueta obligatoria del lado "Marca Propia": lo que se ve es una dirección GENERADA, no el diseño real. */
export const ETIQUETA_EJEMPLO = 'Ejemplo de marca: la tuya se diseña contigo'

/** QR decorativo (no escaneable) con el color de la marca: solo para mostrar que Marca Propia trae el QR con tu marca. */
function QrEjemplo({ semilla, color }: { semilla: string; color: string }) {
  const celdas = useMemo(() => {
    let h = 7; for (const c of semilla) h = ((h * 31) + c.charCodeAt(0)) >>> 0
    return Array.from({ length: 49 }, (_, i) => { h = (h * 1103515245 + 12345) >>> 0; const f = Math.floor(i / 7), c = i % 7; return ((f < 2 && c < 2) || (f < 2 && c > 4) || (f > 4 && c < 2)) ? true : (h >> 16) % 2 === 0 })
  }, [semilla])
  return (
    <svg viewBox="0 0 7 7" className="h-12 w-12 rounded-md bg-white p-1" aria-hidden>
      {celdas.map((on, i) => on ? <rect key={i} x={i % 7} y={Math.floor(i / 7)} width="1" height="1" fill={color} /> : null)}
    </svg>
  )
}

/**
 * Comparador de planes dentro del demo del prospecto: SU menú en dos versiones, sin precios (los precios solo viven en axrobles.com).
 * Izquierda, Vende Directo: su logo y sus colores de hoy en la plantilla estándar. Derecha, Marca Propia: una identidad de EJEMPLO generada, etiquetada como tal.
 */
export function PlanesVs() {
  const demo = useDemo()
  const menu = useCatalogo()
  const [lado, setLado] = useState<'sencillo' | 'marca'>('sencillo')
  const productos = useMemo<Product[]>(() => muestraDeMenu(menu, 4), [menu])
  const categorias = useMemo(() => menu.categories.filter(c => c.id !== 'todos').map(c => c.label), [menu])

  if (!demo) {
    return <p className="p-8 text-center text-sm text-muted">Abre esta página desde la liga de tu demo. <Link href="/" className="underline">Ir al menú</Link></p>
  }
  const slug = slugDeNombre(demo.nombre)
  const dominio = slug.replace(/-/g, '')
  const ejemplo = marcaEjemplo(demo.nombre, demo.color, demo.estilo)
  const estiloActual = demo.estilo ?? 'oscuro'

  return (
    <main className="mx-auto w-full max-w-5xl px-4 pb-16 pt-8 sm:px-6">
      <h1 className="font-display text-3xl font-bold leading-tight text-foreground sm:text-4xl">Así se vería tu menú</h1>
      <p className="mt-2 max-w-xl text-sm text-secondary sm:text-base">El mismo menú de {demo.nombre} en las dos opciones. Lo único que cambia es la marca.</p>

      {/* Celular: un lado a la vez; pantalla ancha: los dos */}
      <div role="tablist" aria-label="Versión" className="mt-6 flex gap-2 md:hidden">
        {([['sencillo', 'Vende Directo'], ['marca', 'Marca Propia']] as const).map(([id, texto]) => (
          <button key={id} role="tab" aria-selected={lado === id} onClick={() => setLado(id)} className={`flex-1 rounded-full border px-3 py-2 text-sm font-semibold ${lado === id ? 'border-brand bg-brand text-inverse' : 'border-border bg-surface text-secondary'}`}>{texto}</button>
        ))}
      </div>

      <div className="mt-8 grid gap-10 md:grid-cols-2 md:gap-8">
        <section aria-label="Vende Directo" className={lado === 'sencillo' ? 'block' : 'hidden md:block'}>
          <h2 className="text-center font-display text-2xl font-bold text-foreground">Vende Directo</h2>
          <p className="mt-1 text-center text-sm text-secondary">Tu menú con tu logo y tus colores de hoy.</p>
          <div className="mt-5">
            <MiniTienda id="sencillo" nombre={demo.nombre} logo={logoDelPaquete(demo)} color={demo.color} estilo={estiloActual} perfil={demo.perfil} categorias={categorias} productos={productos} />
          </div>
          <ul className="mx-auto mt-6 max-w-[19rem] space-y-2 text-sm text-secondary">
            <li>✓ Tu logo y tus colores</li>
            <li>✓ Un QR sencillo con la liga de tu tienda</li>
            <li className="flex items-center gap-2">✓ Tu tienda en <span className="rounded bg-elevated px-2 py-0.5 text-xs text-foreground">{slug}.axrobles.com</span></li>
          </ul>
        </section>

        <section aria-label="Marca Propia" className={lado === 'marca' ? 'block' : 'hidden md:block'}>
          <h2 className="text-center font-display text-2xl font-bold text-foreground">Marca Propia</h2>
          <p className="mt-1 text-center text-sm text-secondary">Una marca nueva, diseñada para tu negocio.</p>
          <p role="note" className="mx-auto mt-3 w-fit max-w-full rounded-full border border-warning/50 bg-warning/10 px-3 py-1 text-center text-[11px] font-semibold text-foreground">{ETIQUETA_EJEMPLO}</p>
          <div className="mt-4">
            <MiniTienda id="marca" nombre={demo.nombre} monograma={ejemplo.monograma} color={ejemplo.color} estilo={ejemplo.estilo} categorias={categorias} productos={productos} />
          </div>
          <ul className="mx-auto mt-6 max-w-[19rem] space-y-3 text-sm text-secondary">
            <li>✓ Logo y colores nuevos</li>
            <li className="flex items-center gap-3"><span aria-hidden className="grid h-12 w-12 shrink-0 place-items-center rounded-full text-base font-bold" style={{ background: ejemplo.color, color: '#fff' }}>{ejemplo.monograma}</span> Foto de perfil para tus redes</li>
            <li className="flex items-center gap-3"><QrEjemplo semilla={slug} color={ejemplo.color} /> QR con tu marca</li>
            <li className="flex items-center gap-2">✓ Dominio propio <span className="rounded bg-elevated px-2 py-0.5 text-xs text-foreground">{dominio}.com</span></li>
          </ul>
        </section>
      </div>

      <div className="mt-12 flex flex-col items-center gap-3 text-center">
        <a href={URL_PLANES} target="_blank" rel="noopener" className="inline-flex items-center gap-1 rounded-full bg-brand px-6 py-3 text-sm font-bold text-inverse hover:opacity-90">Ver precios y planes <span aria-hidden>→</span></a>
        <a href={urlEmpezar(demo.nombre)} target="_blank" rel="noopener" className="text-sm text-secondary underline underline-offset-4">Empezar con mi negocio</a>
        <Link href="/" className="text-xs text-muted underline underline-offset-4">← Volver a mi menú</Link>
      </div>
    </main>
  )
}
