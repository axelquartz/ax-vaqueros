/**
 * Cotizador de envío de EJEMPLO por código postal (no es una tarifa real de ninguna paquetería).
 * - Área de Guadalajara (ejemplo): tarifa fija.
 * - Resto del país: por peso (tramos de ejemplo).
 */
export const ENVIO_LOCAL = 79
export const PESO_CAJA_G = 40
export const TRAMOS_NACIONAL: ReadonlyArray<{ hastaG: number; costo: number }> = [
  { hastaG: 250, costo: 129 },
  { hastaG: 500, costo: 159 },
  { hastaG: 1000, costo: 199 },
]
export const EXTRA_POR_KILO = 40

/** Códigos postales de ejemplo del área de Guadalajara: 44100–44990, Zapopan 45000–45199, Tonalá 45400–45429, Tlaquepaque 45500–45599. */
export function esAreaGuadalajara(cp: string): boolean {
  const n = Number(cp)
  return (n >= 44100 && n <= 44990) || (n >= 45000 && n <= 45199) || (n >= 45400 && n <= 45429) || (n >= 45500 && n <= 45599)
}
export const cpValido = (cp: string) => /^\d{5}$/.test(cp)

export type Cotizacion =
  | { ok: true; zona: 'guadalajara' | 'nacional'; costo: number; pesoG: number; etiqueta: string }
  | { ok: false; motivo: string }

export function cotizarEnvio(cp: string, pesoPiezasG: number): Cotizacion {
  const c = cp.trim()
  if (!cpValido(c)) return { ok: false, motivo: 'Escribe un código postal de 5 dígitos.' }
  if (pesoPiezasG <= 0) return { ok: false, motivo: 'Agrega una pieza para cotizar el envío.' }
  const pesoG = pesoPiezasG + PESO_CAJA_G
  if (esAreaGuadalajara(c)) return { ok: true, zona: 'guadalajara', costo: ENVIO_LOCAL, pesoG, etiqueta: 'Área de Guadalajara · tarifa fija de ejemplo' }
  const tramo = TRAMOS_NACIONAL.find(t => pesoG <= t.hastaG)
  const costo = tramo ? tramo.costo : TRAMOS_NACIONAL[TRAMOS_NACIONAL.length - 1].costo + Math.ceil((pesoG - 1000) / 1000) * EXTRA_POR_KILO
  return { ok: true, zona: 'nacional', costo, pesoG, etiqueta: 'Nacional · por peso, tarifa de ejemplo' }
}
