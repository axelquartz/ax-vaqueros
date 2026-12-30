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

/** Qué foto de cada giro corresponde a qué tipo de producto (por el nombre), para que "Playera básica" no salga con un vestido. Los números son los archivos <giro>-<n>. */
const PISTAS: Partial<Record<GiroPlaceholder, [RegExp, number][]>> = {
  joyeria: [[/collar|cadena|dije|gargantilla/, 1], [/arete|aro|arracada|zarcillo|argolla/, 2], [/brazalete|pulsera|esclava/, 3], [/anillo|sortija/, 4]],
  ropa: [[/vestido|falda/, 2], [/playera|camiseta|t-?shirt|top\b/, 3], [/jean|mezclilla|pantal[oó]n|short|bermuda/, 5], [/camisa/, 4], [/blusa|tunica|túnica|camisola/, 1], [/sudadera|hoodie|su[eé]ter|chamarra|chaleco/, 6], [/jogger|pans|pants|deportiv/, 7]],
  calzado: [[/tenis|sneaker|deportiv/, 1], [/sandalia|huarache|chancla/, 2], [/bot[ií]n|bota|zapato/, 3]],
  cosmetica: [[/serum|s[eé]rum|aceite|tónico|tonico|gotero|esencia/, 1], [/crema|b[aá]lsamo|manteca|mascarilla|jab[oó]n/, 2], [/labial|barra|stick|desodorante/, 3]],
  velas: [[/difusor|varilla|aroma(tizante)?s?\b/, 3], [/pilar|columna|cirio/, 2], [/vela|veladora/, 1]],
  hogar: [[/jarr[oó]n|florero|vasija|maceta/, 1], [/manta|cobija|cobertor|chal/, 2], [/taza|tazas|vaso|plato/, 4]],
  mascotas: [[/cama|colch[oó]n|cojin|cojín/, 1], [/collar|correa|arn[eé]s|pechera/, 2], [/plato|comedero|bebedero|tazón|tazon/, 3]],
  regalos: [[/caja|set|paquete|kit|detalle/, 1], [/taza|vela/, 2]],
  bolsas: [[/tote|shopper|grande|compras/, 1], [/cruzada|crossbody|mini|bandolera|cartera|monedero/, 2]],
}
const sinAcentos = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

/** La foto de muestra de un producto (estable: el mismo nombre siempre cae en la misma variante), o null si ese giro todavía no tiene archivos. */
export function fotoDeMuestra(giro: string | undefined, nombre: string): string | null {
  if (!esGiroPlaceholder(giro)) return null
  const n = VARIANTES_PLACEHOLDER[giro] ?? 0
  if (n < 1) return null
  const t = sinAcentos(nombre)
  for (const [re, k] of PISTAS[giro] ?? []) if (k <= n && re.test(t)) return `/images/placeholders/${giro}-${k}.webp`
  let h = 0
  for (const c of nombre) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return `/images/placeholders/${giro}-${(h % n) + 1}.webp`
}
