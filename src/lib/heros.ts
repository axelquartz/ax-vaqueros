/**
 * Portadas ("heros") genéricas por giro, para los demos que no tienen fotos reales. Siempre se muestran con la etiqueta «Foto de muestra».
 * Servicios: 3 por giro en public/images/heros/servicios/<giro>-<n>.webp (1 = portada, 2 = el despacho, 3 = el local).
 * Tiendas: una por giro y fondo en public/images/heros/tiendas/<giro>-<fondo>.webp. Ver public/images/heros/LEEME.md.
 */
export const HEROS_SERVICIOS = ['contadores', 'medicos', 'dentales', 'psicologos', 'arquitectos', 'notarias', 'consultoria'] as const
export type HeroServicios = (typeof HEROS_SERVICIOS)[number]
export const esHeroServicios = (v: unknown): v is HeroServicios => (HEROS_SERVICIOS as readonly string[]).includes(v as string)

export const HEROS_TIENDAS = ['joyeria', 'ropa', 'calzado', 'cosmetica', 'velas', 'hogar', 'mascotas', 'regalos'] as const
export type HeroTienda = (typeof HEROS_TIENDAS)[number]
export type FondoHero = 'beige' | 'blanco' | 'negro'

/** Foto de muestra de la tienda (giro del placeholder) → giro de su portada. Artesanías y vidrio no tienen portada genérica. */
const DE_PLACEHOLDER: Record<string, HeroTienda | undefined> = { joyeria: 'joyeria', ropa: 'ropa', calzado: 'calzado', cosmetica: 'cosmetica', velas: 'velas', hogar: 'hogar', mascotas: 'mascotas', regalos: 'regalos', bolsas: 'regalos' }
/** Portadas que todavía no existen (el archivo no se generó): se usa la del fondo más parecido. */
const FALTAN = new Set(['ropa-beige'])
const ALTERNA: Record<FondoHero, FondoHero[]> = { beige: ['blanco', 'negro'], blanco: ['beige', 'negro'], negro: ['blanco', 'beige'] }

export const fotosHeroServicios = (g: HeroServicios) => ({ portada: `/images/heros/servicios/${g}-1.webp`, biblioteca: `/images/heros/servicios/${g}-2.webp`, fachada: `/images/heros/servicios/${g}-3.webp` })

/** La portada genérica de una tienda: según la foto de muestra que lleva y su fondo. null si no corresponde. */
export function heroDeTienda(placeholder: string | undefined, fondo: FondoHero): string | null {
  const g = placeholder ? DE_PLACEHOLDER[placeholder] : undefined
  if (!g) return null
  const f = [fondo, ...ALTERNA[fondo]].find(x => !FALTAN.has(`${g}-${x}`))
  return f ? `/images/heros/tiendas/${g}-${f}.webp` : null
}
