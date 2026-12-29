'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { Foto } from '@/tienda-muestra/components/Foto'
import { useCarritoMuestra } from '@/tienda-muestra/CarritoContext'
import { CUPON_EJEMPLO } from '@/tienda-muestra/lib/cupon'
import { BTN_LINEA, BTN_PRIMARIO, ENLACE, ETIQUETA, TITULO } from '@/tienda-muestra/estilos'

const CLAVE = 'axj_popup_visto'
const EVENTO = 'axj-abrir-cupon'

/** Abre el popup del cupón desde cualquier botón de la tienda. */
export const abrirCupon = () => window.dispatchEvent(new Event(EVENTO))

/** Botón que aplica el cupón de ejemplo al carrito. */
export function useAplicarCupon() {
  const { setCupon } = useCarritoMuestra()
  return () => setCupon(CUPON_EJEMPLO.codigo)
}

/**
 * Popup con el cupón de ejemplo: sale una vez por visita (a los 9 segundos, o al llevar el cursor hacia arriba para salir), nunca en el carrito ni en el pago.
 * No pide ningún dato: el botón solo aplica el cupón de ejemplo al carrito. Se cierra con Esc, con el fondo o con "No, gracias".
 */
export function PopupDescuento() {
  const ruta = usePathname()
  const aplicar = useAplicarCupon()
  const [abierto, setAbierto] = useState(false)
  const [aplicado, setAplicado] = useState(false)
  const boton = useRef<HTMLButtonElement>(null)
  const enCompra = /\/(carrito|pago)(\/|$)/.test(ruta)

  const cerrar = useCallback(() => { setAbierto(false); try { sessionStorage.setItem(CLAVE, '1') } catch { /* sin almacenamiento */ } }, [])
  const mostrarSiNoSeVio = useCallback(() => { try { if (sessionStorage.getItem(CLAVE)) return } catch { /* sigue */ } setAbierto(true) }, [])

  useEffect(() => {
    if (enCompra) return
    const t = window.setTimeout(mostrarSiNoSeVio, 9000)
    const salida = (e: MouseEvent) => { if (e.clientY <= 0) mostrarSiNoSeVio() }
    const manual = () => { setAplicado(false); setAbierto(true) }
    document.addEventListener('mouseleave', salida); window.addEventListener(EVENTO, manual)
    return () => { window.clearTimeout(t); document.removeEventListener('mouseleave', salida); window.removeEventListener(EVENTO, manual) }
  }, [enCompra, mostrarSiNoSeVio])

  useEffect(() => {
    if (!abierto) return
    boton.current?.focus()
    const tecla = (e: KeyboardEvent) => { if (e.key === 'Escape') cerrar() }
    document.addEventListener('keydown', tecla)
    return () => document.removeEventListener('keydown', tecla)
  }, [abierto, cerrar])

  if (!abierto) return null
  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-6" role="presentation">
      <div className="axj-fade absolute inset-0 bg-foreground/45 backdrop-blur-[2px]" onClick={cerrar} aria-hidden />
      <div role="dialog" aria-modal="true" aria-labelledby="popup-titulo" className="axj-pop relative grid max-h-[92vh] w-full max-w-3xl overflow-y-auto bg-background sm:grid-cols-[0.9fr_1.1fr]">
        <Foto src="/images/tienda-muestra/portada-duo.webp" alt="Dos mujeres de espaldas, con un arete de ágata y un collar de media luna" posicion="72% center" className="hidden aspect-auto min-h-[26rem] sm:block" />
        <div className="relative space-y-6 px-7 py-10 sm:px-10 sm:py-14">
          <button type="button" onClick={cerrar} aria-label="Cerrar" className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center text-2xl text-secondary transition-colors hover:text-foreground">×</button>
          <p className={ETIQUETA}>Cupón de ejemplo</p>
          <h2 id="popup-titulo" className={`${TITULO} text-5xl`}>10% en tus piezas</h2>
          <p className="text-sm leading-relaxed text-secondary">Usa el cupón de esta tienda de muestra y mira cómo se descuenta en tu carrito. No pedimos ningún dato.</p>
          <p className="inline-block border border-dashed border-foreground px-5 py-3 font-display text-3xl font-bold tracking-[0.16em] text-foreground">{CUPON_EJEMPLO.codigo}</p>
          {aplicado ? (
            <p role="status" className="text-sm text-success">Listo: el cupón quedó aplicado. Lo verás en tu carrito.</p>
          ) : (
            <div className="flex flex-col gap-3">
              <button ref={boton} type="button" onClick={() => { aplicar(); setAplicado(true); window.setTimeout(cerrar, 1700) }} className={BTN_PRIMARIO}>Aplicar mi cupón</button>
              <button type="button" onClick={cerrar} className={BTN_LINEA}>No, gracias</button>
            </div>
          )}
          <p className="text-xs text-secondary">Es una tienda de muestra: no se vende ni se cobra nada. <span className={ENLACE}>Cupón y precios de ejemplo.</span></p>
        </div>
      </div>
    </div>
  )
}
