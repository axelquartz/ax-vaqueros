/**
 * Estilos visuales de los demos de prospectos (solo sitio de demos). Cada estilo es una paleta CLARA completa que reemplaza
 * los tokens de globals.css, más tipografía y radios. El color de marca del negocio se oscurece hasta leerse sobre el fondo
 * del estilo (la paleta base, oscura, lo aclara). Vaquero's real y las pieles actuales no pasan por aquí.
 */
import { aHex, aRgb, contraste, hexValido, mezclar } from '@/lib/brand'

export const ESTILOS = ['cremoso', 'cafe', 'mesa', 'oscuro'] as const
export type EstiloId = (typeof ESTILOS)[number]
export const estiloValido = (s: unknown): EstiloId | null => ((ESTILOS as readonly string[]).includes(s as string) ? (s as EstiloId) : null)

/** Lo que se leyó de la marca del negocio (logo, sitio) para armar un estilo a su medida; lo calcula AxOps y viaja en el paquete. */
export const TIPOGRAFIAS = ['formal', 'rustica', 'moderna', 'condensada'] as const
export const FORMAS = ['angulares', 'suaves', 'redondas'] as const
export type Tipografia = (typeof TIPOGRAFIAS)[number]
export type Formas = (typeof FORMAS)[number]
export interface PerfilMarca {
  /** De dónde salió: la marca leída, o el giro si no hubo nada que leer. */
  fuente: 'logo' | 'sitio' | 'logo+sitio' | 'giro'
  fondo: 'claro' | 'oscuro'
  /** Segundo color de la marca (acentos). */
  color2?: string
  tipografia?: Tipografia
  formas?: Formas
}

/** Tipografías por carácter de la marca: título y texto (variables de next/font definidas en el layout). */
const TIPOS: Record<Tipografia, { display: string; sans: string }> = {
  formal: { display: 'var(--font-playfair)', sans: 'var(--font-manrope)' },
  rustica: { display: 'var(--font-roboto-slab)', sans: 'var(--font-nunito)' },
  moderna: { display: 'var(--font-poppins)', sans: 'var(--font-manrope)' },
  condensada: { display: 'var(--font-big-shoulders)', sans: 'var(--font-instrument-sans)' },
}
/** Forma de las tarjetas: radios [sm, md, lg, xl, 2xl], sombra y borde. */
const FORMAS_DE: Record<Formas, { radios: [string, string, string, string, string]; sombra: string; borde: string }> = {
  angulares: { radios: ['0.125rem', '0.25rem', '0.375rem', '0.5rem', '0.25rem'], sombra: 'none', borde: 'var(--border-strong)' },
  suaves: { radios: ['0.375rem', '0.625rem', '0.875rem', '1.125rem', '0.875rem'], sombra: 'none', borde: 'var(--border)' },
  redondas: { radios: ['0.5rem', '0.875rem', '1.25rem', '1.75rem', '1.75rem'], sombra: '0 10px 22px -12px rgba(60,40,40,.35)', borde: 'transparent' },
}

interface Estilo {
  nombre: string
  /** Paleta oscura: el color de marca se ACLARA para leerse (en los claros se oscurece) y el navegador pinta controles oscuros. */
  oscuro?: boolean
  base: string; surface: string; elevated: string; overlay: string
  subtle: string; border: string; strong: string
  text: string; secondary: string; muted: string
  display: string; sans: string
  radios: [string, string, string, string, string]
  /** Cuánto del color de marca tiñe los fondos (0 a 1): el demo se siente del negocio sin perder la paleta clara. */
  tinte: number
  cardSombra: string
  cardBorde: string
}

export const DEFINICION: Record<EstiloId, Estilo> = {
  oscuro: {
    nombre: 'Oscuro brasa',
    oscuro: true,
    base: '#15120F', surface: '#1E1915', elevated: '#2A231D', overlay: '#352C24',
    subtle: '#241E19', border: '#3A3028', strong: '#54483B',
    text: '#F4ECE0', secondary: '#C9BCA8', muted: '#B5A894',
    display: 'var(--font-big-shoulders)', sans: 'var(--font-instrument-sans)',
    radios: ['0.25rem', '0.5rem', '0.75rem', '1rem', '1rem'],
    tinte: 0.07, cardSombra: 'none', cardBorde: 'var(--border-subtle)',
  },
  cremoso: {
    nombre: 'Cremoso pastel',
    base: '#FFF8F3', surface: '#FFFFFF', elevated: '#FBEFE8', overlay: '#F4E4DB',
    subtle: '#F6E9E0', border: '#EBD8CC', strong: '#D2B9AA',
    text: '#3B2A2F', secondary: '#69565B', muted: '#5F4D51',
    display: 'var(--font-nunito)', sans: 'var(--font-nunito)',
    radios: ['0.5rem', '0.875rem', '1.25rem', '1.75rem', '1.75rem'],
    tinte: 0.1, cardSombra: '0 10px 22px -12px rgba(90,50,60,.35)', cardBorde: 'transparent',
  },
  cafe: {
    nombre: 'Café tostado',
    base: '#F7F3EC', surface: '#FFFFFF', elevated: '#EFE9DF', overlay: '#E6DED1',
    subtle: '#EDE6DA', border: '#DDD3C3', strong: '#B8AA95',
    text: '#2B231C', secondary: '#5B5045', muted: '#625749',
    display: 'var(--font-manrope)', sans: 'var(--font-manrope)',
    radios: ['0.375rem', '0.625rem', '0.875rem', '1.125rem', '0.875rem'],
    tinte: 0.03, cardSombra: 'none', cardBorde: 'var(--border)',
  },
  mesa: {
    nombre: 'Mesa cálida',
    base: '#FBF6EE', surface: '#FFFFFF', elevated: '#F3EBDD', overlay: '#EADFCB',
    subtle: '#F0E7D8', border: '#E1D5BF', strong: '#BFAE90',
    text: '#26201A', secondary: '#584D40', muted: '#5E5346',
    display: 'var(--font-fraunces)', sans: 'var(--font-instrument-sans)',
    radios: ['0.125rem', '0.25rem', '0.375rem', '0.5rem', '0.25rem'],
    tinte: 0.05, cardSombra: 'none', cardBorde: 'var(--border-strong)',
  },
}

const mezclaCon = (a: string, b: string, t: number): string => {
  const [x, y] = [aRgb(a), aRgb(b)]
  return aHex([0, 1, 2].map(i => x[i] + (y[i] - x[i]) * t) as [number, number, number])
}

export interface PaletaEstilo {
  /** Relleno de marca (botones, chips, insignias): el color del negocio tal cual, ajustado solo si su texto encima no se lee. */
  brand: string
  /** Tinta de marca para texto y precios: el mismo tono, oscurecido hasta leerse (4.5:1) sobre los fondos del estilo. */
  tinta: string
  brandLight: string
  brandMuted: string
  /** Color del texto sobre el relleno de marca. */
  inverso: string
  base: string; surface: string; elevated: string; overlay: string
}

/** Todos los colores del estilo para un negocio: fondos teñidos con su marca, relleno y tinta separados. */
export function paletaEstilo(color: string, estilo: EstiloId): PaletaEstilo {
  const base = hexValido(color)
  if (!base) throw new Error(`Color inválido: ${color}`)
  const e = DEFINICION[estilo]
  const t = e.tinte
  const fondos = {
    base: mezclaCon(e.base, base, t), surface: mezclaCon(e.surface, base, t * 0.3),
    elevated: mezclaCon(e.elevated, base, t), overlay: mezclaCon(e.overlay, base, t),
  }
  const claro = '#FFFFFF', oscuro = '#14100D'
  const mejor = (c: string) => (contraste(claro, c) >= contraste(oscuro, c) ? claro : oscuro)
  // Relleno: si ni el blanco ni el negro leen sobre él (colores medios), se aclara/oscurece poco a poco.
  let brand = base
  for (let paso = 1; contraste(mejor(brand), brand) < 4.5 && paso <= 20; paso++) {
    brand = mezclar(base, (luminanciaAlta(base) ? 1 : -1) * paso * 0.04)
  }
  let tinta = brand
  const peor = [fondos.base, fondos.surface, fondos.elevated, fondos.overlay]
  // Fondo claro: la tinta se oscurece; fondo oscuro: se aclara.
  const signo = e.oscuro ? 1 : -1
  for (let paso = 1; Math.min(...peor.map(f => contraste(tinta, f))) < 4.5 && paso <= 25; paso++) tinta = mezclar(base, signo * paso * 0.04)
  return { brand, tinta, brandLight: mezclar(brand, e.oscuro ? 0.18 : 0.15), brandMuted: mezclar(tinta, e.oscuro ? -0.3 : 0.35), inverso: mejor(brand), ...fondos }
}
const luminanciaAlta = (hex: string): boolean => contraste(hex, '#FFFFFF') < contraste(hex, '#000000')

/** CSS que pinta todo el sitio con el estilo y el color del negocio (sustituye a cssDeMarca). Con `alcance` distinto de :root solo pinta ese contenedor
 *  (para mostrar dos estilos a la vez, como en el comparador de planes): sin tocar el resto de la página. */
export function cssDeEstilo(color: string, estilo: EstiloId, alcance = ':root', perfil?: PerfilMarca | null): string {
  const e = DEFINICION[estilo]
  const p = paletaEstilo(color, estilo)
  // A la medida: la marca leída manda sobre el estilo base en tipografía, forma de tarjetas y segundo color.
  const tipo = perfil?.tipografia ? TIPOS[perfil.tipografia] : { display: e.display, sans: e.sans }
  const forma = perfil?.formas ? FORMAS_DE[perfil.formas] : null
  const [sm, md, lg, xl, x2] = forma?.radios ?? e.radios
  const color2 = hexValido(perfil?.color2) ?? p.brand
  const vars = `--brand:${p.brand};--brand-ink:${p.tinta};--brand-light:${p.brandLight};--brand-muted:${p.brandMuted};--brand-2:${color2};`
    + `--bg-base:${p.base};--bg-surface:${p.surface};--bg-elevated:${p.elevated};--bg-overlay:${p.overlay};`
    + `--border-subtle:${e.subtle};--border:${e.border};--border-strong:${e.strong};`
    + `--text:${e.text};--text-secondary:${e.secondary};--text-muted:${e.muted};--text-inverse:${p.inverso};`
    + (e.oscuro ? `--success:#6DB38A;--error:#DE6A55;--warning:#D9AA55;` : `--success:#2F7D4F;--error:#B3402D;--warning:#9A6A12;`)
    + `--f-display:${tipo.display};--f-sans:${tipo.sans};`
    + `--r-sm:${sm};--r-md:${md};--r-lg:${lg};--r-xl:${xl};--r-2xl:${x2};`
    + `--card-sombra:${forma?.sombra ?? e.cardSombra};--card-borde:${forma?.borde ?? e.cardBorde};`
  if (alcance !== ':root') return `${alcance}{${vars}color-scheme:${e.oscuro ? 'dark' : 'light'};background:${p.base};color:${e.text};font-family:${tipo.sans},ui-sans-serif,system-ui,sans-serif}`
  return `:root{${vars}}html{color-scheme:${e.oscuro ? 'dark' : 'light'} !important}body{font-family:${tipo.sans},ui-sans-serif,system-ui,sans-serif}`
}
