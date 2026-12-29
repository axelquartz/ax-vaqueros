/** Cupón de ejemplo de la tienda de muestra: un porcentaje sobre las piezas (no sobre empaque ni envío). */
export const CUPON_EJEMPLO = { codigo: 'MUESTRA10', porcentaje: 10 } as const

export type ResultadoCupon =
  | { valido: true; codigo: string; descuento: number; mensaje: string }
  | { valido: false; descuento: 0; mensaje: string }

export function aplicarCupon(texto: string, subtotalPiezas: number): ResultadoCupon {
  const codigo = texto.trim().toUpperCase()
  if (!codigo) return { valido: false, descuento: 0, mensaje: '' }
  if (codigo !== CUPON_EJEMPLO.codigo) return { valido: false, descuento: 0, mensaje: 'Ese cupón no existe en la tienda de muestra.' }
  if (subtotalPiezas <= 0) return { valido: false, descuento: 0, mensaje: 'Agrega una pieza para usar el cupón.' }
  const descuento = Math.round(subtotalPiezas * CUPON_EJEMPLO.porcentaje) / 100
  return { valido: true, codigo, descuento: Math.round(descuento), mensaje: `Cupón ${codigo}: ${CUPON_EJEMPLO.porcentaje}% en tus piezas.` }
}
