/**
 * Capa de marca automática: con el color principal del restaurante arma la paleta del menú
 * (--brand, --brand-light, --brand-muted) cuidando que se lea sobre el fondo oscuro.
 * Lógica pura, sin dependencias, para poder probarla y usarla en el alta y en el sitio.
 */

export interface Marca {
  /** Logo del restaurante; null = el de Vaquero's que viene en /images/brand. */
  logo: { src: string; alt?: string } | null
  /** Color principal en hex (#RRGGBB); null = la paleta original del sitio. */
  color: string | null
  /** Título de la pestaña; null = el del sitio original. */
  titulo: string | null
  kit: { cupon: { codigo: string; descuentoPct: number } }
  /** Sin logo propio: el nombre del restaurante se muestra como texto en lugar del logo de Vaquero's. */
  logoTexto?: boolean
  /** Ícono de la app y la pestaña generado por la tienda (/icon.svg) en lugar de los PNG de Vaquero's. */
  iconoSvg?: boolean
}

/** Fondo más claro de la paleta oscura (--bg-elevated): el color de marca debe leerse también ahí. */
const FONDO = '#28211B'
const CONTRASTE_MINIMO = 4.5

type Rgb = [number, number, number]

export function hexValido(s: string | null | undefined): string | null {
  const m = /^#?([0-9a-f]{6}|[0-9a-f]{3})$/i.exec((s ?? '').trim())
  if (!m) return null
  const h = m[1].length === 3 ? m[1].split('').map(c => c + c).join('') : m[1]
  return `#${h.toUpperCase()}`
}

export function aRgb(hex: string): Rgb {
  const h = hex.replace('#', '')
  return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)) as Rgb
}

export function aHex([r, g, b]: Rgb): string {
  return `#${[r, g, b].map(v => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')).join('').toUpperCase()}`
}

/** Mezcla con blanco (t > 0) o con negro (t < 0). */
export function mezclar(hex: string, t: number): string {
  const [r, g, b] = aRgb(hex)
  const destino = t > 0 ? 255 : 0
  const k = Math.abs(t)
  return aHex([r + (destino - r) * k, g + (destino - g) * k, b + (destino - b) * k])
}

export function luminancia(hex: string): number {
  const [r, g, b] = aRgb(hex).map(v => {
    const c = v / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function contraste(a: string, b: string): number {
  const [l1, l2] = [luminancia(a), luminancia(b)].sort((x, y) => y - x)
  return (l1 + 0.05) / (l2 + 0.05)
}

/**
 * Paleta a partir del color del restaurante. Si el color es muy oscuro para leerse sobre el
 * fondo, se aclara poco a poco hasta llegar a 4.5:1 (nivel AA). El texto sobre botones de marca
 * (--text-inverse, casi negro) también queda legible, porque un color que cumple contra el fondo
 * oscuro es lo bastante claro para llevar texto oscuro encima.
 */
export function paletaDesde(color: string): { brand: string; brandLight: string; brandMuted: string; ajustado: boolean } {
  const base = hexValido(color)
  if (!base) throw new Error(`Color inválido: ${color}`)
  let brand = base
  let paso = 0
  while (contraste(brand, FONDO) < CONTRASTE_MINIMO && paso < 20) {
    paso++
    brand = mezclar(base, paso * 0.05)
  }
  return { brand, brandLight: mezclar(brand, 0.18), brandMuted: mezclar(brand, -0.3), ajustado: brand !== base }
}

/** CSS para inyectar en <head>. Vacío si la marca no trae color (se queda la paleta original). */
export function cssDeMarca(marca: Pick<Marca, 'color'>): string {
  const color = hexValido(marca.color)
  if (!color) return ''
  const p = paletaDesde(color)
  return `:root{--brand:${p.brand};--brand-light:${p.brandLight};--brand-muted:${p.brandMuted};}`
}

/**
 * Color dominante de una imagen (los píxeles RGBA de un canvas). Ignora transparentes, casi blancos,
 * casi negros y grises, y agrupa en cubetas para quedarse con el tono más frecuente. null si el logo
 * es solo blanco, negro o gris.
 */
export function colorDominante(pixeles: ArrayLike<number>): string | null {
  const cubetas = new Map<string, { n: number; r: number; g: number; b: number }>()
  for (let i = 0; i + 3 < pixeles.length; i += 4) {
    const r = pixeles[i], g = pixeles[i + 1], b = pixeles[i + 2], a = pixeles[i + 3]
    if (a < 128) continue
    const max = Math.max(r, g, b), min = Math.min(r, g, b)
    if (max < 40 || min > 225 || max - min < 40) continue
    const k = `${r >> 5}-${g >> 5}-${b >> 5}`
    const c = cubetas.get(k) ?? { n: 0, r: 0, g: 0, b: 0 }
    c.n++; c.r += r; c.g += g; c.b += b
    cubetas.set(k, c)
  }
  let mejor: { n: number; r: number; g: number; b: number } | null = null
  for (const c of cubetas.values()) if (!mejor || c.n > mejor.n) mejor = c
  return mejor ? aHex([mejor.r / mejor.n, mejor.g / mejor.n, mejor.b / mejor.n]) : null
}

/** Código de cupón válido para el panel de promociones: letras y números, 3 a 20. */
export function codigoCuponValido(s: string): boolean {
  return /^[A-Z0-9]{3,20}$/.test(s)
}
