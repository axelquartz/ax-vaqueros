'use client'

import { abrirCupon } from '@/tienda-muestra/components/PopupDescuento'
import { BTN_LINEA } from '@/tienda-muestra/estilos'

/** Abre el popup del cupón de ejemplo. */
export function BotonAbrirCupon() {
  return <button type="button" onClick={abrirCupon} className={BTN_LINEA}>Ver mi cupón</button>
}
