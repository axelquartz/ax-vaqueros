'use client'

import { useDemo } from '@/lib/demoCliente'
import { urlEmpezar } from '@/lib/empezar'
import { textoVencimiento, valorDelDemo } from '@/lib/valorDemo'

/** Botón de paso siguiente de los demos nuevos: lleva a axrobles.com/empezar con el nombre del negocio. */
export function BotonEstaTienda({ className = '' }: { className?: string }) {
  const demo = useDemo()
  return (
    <a href={urlEmpezar(demo?.nombre)} target="_blank" rel="noopener" className={`inline-flex min-h-11 items-center justify-center rounded-[var(--radius-md)] bg-brand px-6 text-xs font-bold uppercase tracking-[0.18em] text-inverse hover:opacity-90 ${className}`}>
      Quiero esta tienda con mi menú
    </a>
  )
}

/** Fecha hasta la que está disponible la muestra (solo demos publicados). */
export function VenceMuestra({ className = '' }: { className?: string }) {
  const demo = useDemo()
  const t = textoVencimiento(demo?.vence)
  return t ? <p className={`text-xs text-muted ${className}`}>{t}.</p> : null
}

/**
 * Recuadro de la portada de los demos NUEVOS (con canal y/o fecha de vencimiento en su paquete): qué gana el dueño según cómo pide hoy, el botón para pedir su tienda
 * y hasta cuándo está la muestra. Sin dato del canal no hay recuadro de valor. Los demos anteriores no traen nada de esto y no cambian.
 */
export function RecuadroValor() {
  const demo = useDemo()
  if (!demo) return null
  const valor = valorDelDemo(demo.canal, demo.menu, demo.simulado?.menu === true)
  const vence = textoVencimiento(demo.vence)
  if (!valor && !vence) return null
  return (
    <section aria-label="Lo que ganas con tu tienda" className="max-w-[min(90vw,1200px)] mx-auto w-full pt-8">
      <div className="border-y border-border py-6 space-y-2.5">
        {valor && (<>
          <h2 className="font-display text-2xl font-semibold leading-tight text-foreground">{valor.titulo}</h2>
          <p className="text-sm text-secondary">{valor.texto}</p>
          {valor.nota && <p className="text-xs text-muted">{valor.nota}</p>}
        </>)}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1">
          <BotonEstaTienda />
          <VenceMuestra />
        </div>
      </div>
    </section>
  )
}

/** Al terminar el pedido de prueba de un demo publicado: el paso siguiente justo cuando el dueño acaba de ver cómo se pide. */
export function PasoSiguienteDemo() {
  const demo = useDemo()
  if (!demo?.vence || demo.previa) return null
  return (
    <div className="rounded-xl border border-brand/50 bg-brand/10 p-4 text-center space-y-2">
      <p className="text-foreground text-sm font-semibold">¿Te gustó cómo se pide?</p>
      <p className="text-secondary text-xs leading-snug">Así quedaría tu tienda con tu menú.</p>
      <BotonEstaTienda />
      <VenceMuestra />
    </div>
  )
}

/**
 * Cierre de la carta en un demo publicado (con fecha de vencimiento): después de haberla recorrido, el paso siguiente a un clic. Honesto: dice que es una muestra y con qué se completaría.
 * No aparece en la tienda real, ni en vistas previas, ni en demos de giro.
 */
export function CierreDemo() {
  const demo = useDemo()
  if (!demo?.vence || demo.previa) return null
  return (
    <section aria-label="Tu menú así" className="mx-auto w-full max-w-[min(90vw,720px)] px-4 pb-20 pt-4 text-center">
      <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.3em] text-muted">¿Te gusta cómo se ve?</p>
      <h2 className="font-display text-3xl font-semibold leading-tight text-foreground sm:text-4xl">Así se vería {demo.nombre} con su menú real</h2>
      <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-secondary sm:text-base">Esto es una muestra armada con lo que se encontró en línea. Con tus platillos, tus precios y tus fotos, tus clientes pedirían directo desde aquí.</p>
      <div className="mt-7 flex flex-col items-center gap-3">
        <BotonEstaTienda className="cta-brillo" />
        <VenceMuestra />
      </div>
    </section>
  )
}
