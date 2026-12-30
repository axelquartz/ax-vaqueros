/**
 * Fotos de muestra genéricas para las tiendas de demo de un prospecto SIN foto real de sus productos.
 * Solo para giros que lo admiten (joyería, ropa lisa, calzado básico, cosmética sin etiqueta, velas, hogar, accesorios de mascotas, regalos, bolsas y,
 * si no hay NINGUNA foto real, artesanías y vidrio soplado). AxOps decide si el negocio lo admite y manda el giro en el paquete; aquí solo se muestra.
 * Cada foto lleva siempre la etiqueta "Foto de muestra". Si para ese giro todavía no hay archivos, la tienda muestra el recuadro "Aquí va la foto real de tu producto".
 */
export const GIROS_PLACEHOLDER = ['joyeria', 'ropa', 'calzado', 'cosmetica', 'velas', 'hogar', 'mascotas', 'regalos', 'bolsas', 'artesanias', 'vidrio'] as const
export type GiroPlaceholder = (typeof GIROS_PLACEHOLDER)[number]

/** Cuántas fotos hay por giro en public/images/placeholders/<giro>-<n>.webp (n desde 1). Sube el número cuando agregues archivos; 0 o ausente = todavía no hay. */
export const VARIANTES_PLACEHOLDER: Partial<Record<GiroPlaceholder, number>> = {
  joyeria: 4, ropa: 7, calzado: 3, cosmetica: 3, velas: 3, hogar: 4, mascotas: 3, regalos: 2, bolsas: 2,
  // Solo se usan si el demo no tiene NINGUNA foto real (cada pieza es única): por eso hay una sola de cada una.
  artesanias: 1, vidrio: 1,
}

export const esGiroPlaceholder = (v: unknown): v is GiroPlaceholder => typeof v === 'string' && (GIROS_PLACEHOLDER as readonly string[]).includes(v)

/** La foto de muestra de un producto (estable: el mismo nombre siempre cae en la misma variante), o null si ese giro todavía no tiene archivos. */
export function fotoDeMuestra(giro: string | undefined, nombre: string): string | null {
  if (!esGiroPlaceholder(giro)) return null
  const n = VARIANTES_PLACEHOLDER[giro] ?? 0
  if (n < 1) return null
  let h = 0
  for (const c of nombre) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return `/images/placeholders/${giro}-${(h % n) + 1}.webp`
}
