'use client'

import { useState } from 'react'
import { Foto } from '@/tienda-muestra/components/Foto'
import { useAplicarCupon } from '@/tienda-muestra/components/PopupDescuento'
import { CUPON_EJEMPLO } from '@/tienda-muestra/lib/cupon'
import { ETIQUETA } from '@/tienda-muestra/estilos'

/** Banda del cupón de ejemplo, de lado a lado: foto grande a la izquierda y el cupón sobre fondo oscuro. */
export function BandaCupon() {
  const aplicar = useAplicarCupon()
  const [listo, setListo] = useState(false)
  return (
    <section aria-label="Cupón de ejemplo" className="axj-oscuro grid bg-foreground text-inverse md:grid-cols-2">
      <Foto src="/images/tienda-muestra/portada-mano.webp" alt="Una mano junto a un brazalete de oro y un collar de perlas sobre lino" posicion="center" className="aspect-[16/10] md:aspect-auto md:min-h-[34rem]" />
      <div className="flex flex-col justify-center gap-7 px-7 py-14 sm:px-14 lg:px-20">
        <p className={`${ETIQUETA} !text-inverse/70`}>Cupón de ejemplo</p>
        <h2 className="font-display text-5xl font-extrabold uppercase leading-[0.92] tracking-[-0.02em] sm:text-6xl xl:text-7xl">{CUPON_EJEMPLO.porcentaje}% en tus piezas</h2>
        <p className="max-w-md text-base leading-relaxed text-inverse/80">Elige lo que más te guste, aplica el cupón y mira cómo se descuenta en tu carrito, con empaque y envío de ejemplo.</p>
        <div className="flex flex-wrap items-center gap-4">
          <button type="button" onClick={() => { aplicar(); setListo(true) }} className="inline-flex h-12 items-center justify-center bg-inverse px-8 text-xs font-bold uppercase tracking-[0.18em] text-foreground transition-opacity hover:opacity-85">Aplicar {CUPON_EJEMPLO.codigo}</button>
          <span className="border border-dashed border-inverse/60 px-4 py-3 font-display text-xl font-bold tracking-[0.16em]">{CUPON_EJEMPLO.codigo}</span>
        </div>
        <p role="status" className="min-h-5 text-sm text-inverse/80">{listo ? 'Listo: el cupón quedó aplicado. Lo verás en tu carrito.' : ''}</p>
      </div>
    </section>
  )
}
