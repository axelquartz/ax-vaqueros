/**
 * Alta automática de un restaurante nuevo.
 *
 * Convierte la solicitud que el restaurante llena en axrobles.com/empezar
 * (datos del negocio, horario y menú en CSV) en los tres archivos que usa la
 * tienda: business.json, hours.json y menu.json. No llama a ninguna API, no
 * escribe en la base y no manda nada a nadie: solo transforma y valida.
 *
 * El archivo no importa nada en tiempo de ejecución (solo tipos), para que el
 * script `npm run alta` lo pueda correr con Node sin instalar dependencias.
 */
import { hexValido, paletaDesde, type Marca } from '../brand.ts'
import type { Category, MenuData, Product, VariantGroup, VariantOption } from '../../types/menu'

export interface ErrorAlta {
  campo: string
  mensaje: string
  fila?: number
}

export type PlanId = 'recoger' | 'entrega' | 'hechoparati'

export interface SolicitudAlta {
  negocio: string
  plan: PlanId | string
  /** Subdominio deseado; si falta se arma con el nombre del negocio. */
  subdominio?: string
  giro?: string
  eslogan?: string
  descripcion?: string
  direccion: string
  whatsapp: string
  telefono?: string
  correo: string
  razonSocial?: string
  instagram?: string
  facebook?: string
  tiktok?: string
  /** Texto libre: "Lun-Vie 13:00-22:00; Sáb-Dom 12:00-23:00; Mar cerrado". */
  horario: string
  /** El menú en CSV (encabezados: categoria, producto, descripcion, precio, opciones, foto). */
  menuCsv: string
  /** Si el restaurante aceptó recibir mensajes por WhatsApp (casilla sin marcar por defecto). */
  aceptaWhatsapp?: boolean | string
  /** Dirección https del logo que subió (el formulario de Netlify guarda el archivo y da su URL). */
  logo?: string
  /** Color principal (#RRGGBB). El formulario lo propone solo a partir del logo y el restaurante lo puede cambiar. */
  color?: string
}

export interface Horario {
  alwaysOpen: boolean
  timezone: string
  schedule: { day: number; label: string; open: string | null; close: string | null }[]
}

export interface Negocio {
  name: string
  tagline: string
  description: string
  address: string
  phone: string
  legalName: string
  privacyPhone: string
  whatsapp: string
  email: string
  social: { instagram?: string; facebook?: string; tiktok?: string }
  gallery: string[]
}

export interface ResultadoAlta {
  /** Capa de marca para src/data/brand.json. logo.src apunta al archivo que el script descarga. */
  marca: Marca
  /** URL original del logo, para descargarlo. */
  logoUrl: string | null
  slug: string
  subdominio: string
  plan: PlanId | null
  negocio: Negocio
  horario: Horario
  menu: MenuData
  aceptaWhatsapp: boolean
  errores: ErrorAlta[]
  avisos: string[]
  /** Lo que falta para lanzar y que el restaurante puede completar después desde su panel. */
  pendientes: string[]
  /** true cuando no hay errores: se puede crear la tienda sin que Axel intervenga. */
  listo: boolean
}

// ---------------------------------------------------------------------------
// Textos y slugs

export function sinAcentos(s: string): string {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
}

export function slugify(s: string, max = 30): string {
  const base = sinAcentos(s)
    .toLowerCase()
    .replace(/&/g, ' y ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return base.slice(0, max).replace(/-+$/g, '')
}

export const SUBDOMINIOS_RESERVADOS = [
  'www', 'admin', 'api', 'app', 'demo', 'mail', 'correo', 'soporte', 'ayuda', 'axrobles', 'panel',
  'pedidos', 'status', 'blog', 'empezar', 'pago', 'pagos', 'cuenta', 'login', 'ops', 'test', 'dev',
]

/** Devuelve el motivo si el subdominio no sirve, o null si está bien. */
export function validarSubdominio(slug: string): string | null {
  if (slug.length < 3) return 'El subdominio necesita al menos 3 letras o números.'
  if (slug.length > 30) return 'El subdominio puede tener hasta 30 caracteres.'
  if (!/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(slug)) return 'Usa solo letras sin acento, números y guiones.'
  if (SUBDOMINIOS_RESERVADOS.includes(slug)) return `"${slug}" está reservado; elige otro.`
  return null
}

/** Normaliza un WhatsApp de México al formato de wa.me (52 + 10 dígitos). */
export function normalizarWhatsapp(s: string): string | null {
  let d = (s || '').replace(/\D/g, '')
  if (d.startsWith('00')) d = d.slice(2)
  if (d.length === 13 && d.startsWith('521')) d = '52' + d.slice(3)
  if (d.length === 10) d = '52' + d
  return /^52\d{10}$/.test(d) ? d : null
}

export function correoValido(s: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test((s || '').trim())
}

function siONo(v: boolean | string | undefined): boolean {
  if (typeof v === 'boolean') return v
  return /^(si|sí|true|on|1|yes|acepto)$/i.test((v || '').trim())
}

// ---------------------------------------------------------------------------
// CSV

/** Lector de CSV tolerante: comillas, saltos de línea dentro de comillas, BOM y separador , ; o tab. */
export function parseCsv(texto: string): string[][] {
  const t = texto.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n')
  const primera = t.split('\n', 1)[0] ?? ''
  const cuenta = (c: string) => primera.split(c).length - 1
  const sep = cuenta('\t') > cuenta(',') && cuenta('\t') > cuenta(';') ? '\t' : cuenta(';') > cuenta(',') ? ';' : ','
  const filas: string[][] = []
  let fila: string[] = []
  let celda = ''
  let enComillas = false
  for (let i = 0; i < t.length; i++) {
    const c = t[i]
    if (enComillas) {
      if (c === '"' && t[i + 1] === '"') { celda += '"'; i++ }
      else if (c === '"') enComillas = false
      else celda += c
    } else if (c === '"' && celda.trim() === '') { celda = ''; enComillas = true }
    else if (c === sep) { fila.push(celda.trim()); celda = '' }
    else if (c === '\n') { fila.push(celda.trim()); filas.push(fila); fila = []; celda = '' }
    else celda += c
  }
  if (celda !== '' || fila.length) { fila.push(celda.trim()); filas.push(fila) }
  return filas.filter(f => f.some(x => x !== ''))
}

/** "$1,250.50" → 1250.5 · "89" → 89 · "1.250" → 1250 · "12,5" → 12.5. Devuelve null si no es un precio. */
export function normalizarPrecio(s: string): number | null {
  let t = (s || '').replace(/mxn|\$|\s/gi, '')
  if (!t) return null
  if (t.includes(',') && t.includes('.')) {
    t = t.lastIndexOf(',') > t.lastIndexOf('.') ? t.replace(/\./g, '').replace(',', '.') : t.replace(/,/g, '')
  } else if (t.includes(',')) {
    t = /,\d{3}$/.test(t) ? t.replace(/,/g, '') : t.replace(',', '.')
  } else if (/^\d{1,3}(\.\d{3})+$/.test(t)) {
    t = t.replace(/\./g, '')
  }
  if (!/^\d+(\.\d{1,2})?$/.test(t)) return null
  return Math.round(parseFloat(t) * 100) / 100
}

const COLUMNAS: Record<string, string[]> = {
  categoria: ['categoria', 'categoría', 'category', 'seccion', 'sección'],
  producto: ['producto', 'nombre', 'platillo', 'product', 'name'],
  descripcion: ['descripcion', 'descripción', 'description', 'detalle'],
  precio: ['precio', 'price', 'costo'],
  opciones: ['opciones', 'variantes', 'options', 'extras'],
  foto: ['foto', 'imagen', 'image', 'url foto', 'url imagen'],
}

function columna(encabezados: string[], nombre: string): number {
  const alias = COLUMNAS[nombre].map(a => sinAcentos(a))
  return encabezados.findIndex(h => alias.includes(sinAcentos(h.toLowerCase().trim())))
}

const EMOJIS: [RegExp, string][] = [
  [/bebida|refresco|agua|jugo|malteada|licuado|soda/, '🥤'],
  [/cafe|espresso|latte|capuch/, '☕'],
  [/cerveza|chela|bar|coctel|mezcal|tequila/, '🍺'],
  [/postre|pastel|dulce|helado|nieve|pay|crepa/, '🍰'],
  [/hamburguesa|burger/, '🍔'],
  [/pizza/, '🍕'],
  [/taco|quesadilla|burrito|gringa/, '🌮'],
  [/alita|boneless|pollo/, '🍗'],
  [/ensalada|bowl|vegano|verde/, '🥗'],
  [/sushi|roll|poke/, '🍣'],
  [/papas|extra|complemento|guarnic|orden/, '🍟'],
  [/desayuno|huevo|chilaquil/, '🍳'],
  [/hot ?dog|banderilla|salchi/, '🌭'],
  [/pan|panader|bagel|sandwich|torta/, '🥪'],
]

function emojiPara(categoria: string): string {
  const c = sinAcentos(categoria.toLowerCase())
  return EMOJIS.find(([re]) => re.test(c))?.[1] ?? '🍽️'
}

/**
 * Columna "opciones": grupos separados por "|"; cada grupo "Nombre: opción, opción +precio".
 * Un "*" después del nombre lo hace obligatorio; "(varios)" deja elegir más de una.
 * Ej.: "Sabor*: BBQ, Búfalo, Mango habanero | Extras (varios): Queso +15, Tocino +20"
 */
export function parseOpciones(texto: string): { grupos: VariantGroup[]; errores: string[] } {
  const grupos: VariantGroup[] = []
  const errores: string[] = []
  for (const parte of (texto || '').split('|').map(p => p.trim()).filter(Boolean)) {
    const dosPuntos = parte.indexOf(':')
    if (dosPuntos < 1) { errores.push(`"${parte}" no tiene el formato "Nombre: opción, opción".`); continue }
    let nombre = parte.slice(0, dosPuntos).trim()
    const multi = /\((varios|varias|multiple|múltiple)\)/i.test(nombre)
    nombre = nombre.replace(/\((varios|varias|multiple|múltiple)\)/i, '').trim()
    const required = nombre.endsWith('*')
    nombre = nombre.replace(/\*+$/, '').trim()
    const opciones: VariantOption[] = []
    const usados = new Set<string>()
    for (const o of parte.slice(dosPuntos + 1).split(',').map(x => x.trim()).filter(Boolean)) {
      const m = o.match(/^(.*?)\s*\+\s*\$?\s*([\d.,]+)\s*$/)
      const label = (m ? m[1] : o).trim()
      const price = m ? normalizarPrecio(m[2]) : 0
      if (!label || price === null) { errores.push(`Opción "${o}" en "${nombre}" no se entiende.`); continue }
      let id = slugify(label).replace(/-/g, '_') || 'opcion'
      while (usados.has(id)) id += '_2'
      usados.add(id)
      opciones.push({ id, label, price })
    }
    if (!opciones.length) { errores.push(`El grupo "${nombre}" no tiene opciones.`); continue }
    grupos.push({ label: nombre, required, multi, options: opciones })
  }
  return { grupos, errores }
}

function mismoGrupo(a: VariantGroup, b: VariantGroup): boolean {
  return JSON.stringify(a) === JSON.stringify(b)
}

export function menuDesdeCsv(texto: string): { menu: MenuData; errores: ErrorAlta[]; avisos: string[] } {
  const errores: ErrorAlta[] = []
  const avisos: string[] = []
  const menu: MenuData = { categories: [{ id: 'todos', label: 'Todos', emoji: '🍽️' }], variants: {}, products: [] }
  const filas = parseCsv(texto || '')
  if (filas.length < 2) {
    errores.push({ campo: 'menu', mensaje: 'El menú necesita una fila de encabezados y al menos un producto.' })
    return { menu, errores, avisos }
  }
  const [enc, ...datos] = filas
  const col = {
    categoria: columna(enc, 'categoria'), producto: columna(enc, 'producto'), descripcion: columna(enc, 'descripcion'),
    precio: columna(enc, 'precio'), opciones: columna(enc, 'opciones'), foto: columna(enc, 'foto'),
  }
  for (const req of ['categoria', 'producto', 'precio'] as const) {
    if (col[req] < 0) errores.push({ campo: 'menu', mensaje: `Falta la columna "${req}" en el encabezado.` })
  }
  if (errores.length) return { menu, errores, avisos }

  const ids = new Set<string>()
  const sinFoto: string[] = []
  datos.forEach((f, i) => {
    const fila = i + 2
    const celda = (k: keyof typeof col) => (col[k] >= 0 ? (f[col[k]] ?? '').trim() : '')
    const nombre = celda('producto')
    const categoria = celda('categoria') || 'Menú'
    if (!nombre) { errores.push({ fila, campo: 'producto', mensaje: 'Falta el nombre del producto.' }); return }
    const precio = normalizarPrecio(celda('precio'))
    if (precio === null) { errores.push({ fila, campo: 'precio', mensaje: `El precio de "${nombre}" no es un número.` }); return }
    if (precio === 0) avisos.push(`Fila ${fila}: "${nombre}" tiene precio $0; revisa si su precio va en las opciones.`)

    const catId = slugify(categoria) || 'menu'
    if (!menu.categories.some(c => c.id === catId)) {
      const cat: Category = { id: catId, label: categoria, emoji: emojiPara(categoria) }
      menu.categories.push(cat)
    }

    const { grupos, errores: errOp } = parseOpciones(celda('opciones'))
    errOp.forEach(m => errores.push({ fila, campo: 'opciones', mensaje: m }))
    const claves: string[] = []
    for (const g of grupos) {
      const base = slugify(g.label).replace(/-/g, '_') || 'opciones'
      let clave = base
      let n = 2
      while (menu.variants[clave] && !mismoGrupo(menu.variants[clave], g)) clave = `${base}_${n++}`
      menu.variants[clave] = g
      claves.push(clave)
    }

    let id = slugify(nombre, 40) || `producto-${fila}`
    const idBase = id
    let n = 2
    while (ids.has(id)) id = `${idBase}-${n++}`
    ids.add(id)

    const foto = celda('foto')
    const image = /^https:\/\//i.test(foto) ? foto : null
    if (foto && !image) avisos.push(`Fila ${fila}: la foto de "${nombre}" no es un enlace https; queda sin foto.`)
    if (!image) sinFoto.push(nombre)

    const producto: Product = {
      id, categoryId: catId, name: nombre, description: celda('descripcion'), price: precio,
      available: true, featured: false, variantGroups: claves, image,
    }
    menu.products.push(producto)
  })
  // Los tres primeros productos con foto quedan destacados para que la portada no se vea vacía.
  menu.products.filter(p => p.image).slice(0, 3).forEach(p => { p.featured = true })
  if (sinFoto.length) avisos.push(`${sinFoto.length} producto(s) sin foto; se pueden subir después desde el panel.`)
  if (!menu.products.length && !errores.length) errores.push({ campo: 'menu', mensaje: 'El menú no tiene productos.' })
  return { menu, errores, avisos }
}

// ---------------------------------------------------------------------------
// Horario

const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']
const ABREV: [RegExp, number][] = [
  [/^dom/, 0], [/^lu|^l$/, 1], [/^ma|^mar$/, 2], [/^mi|^x$/, 3], [/^ju|^j$/, 4], [/^vi|^v$/, 5], [/^sa|^s$/, 6], [/^d$/, 0],
]

function dia(s: string): number | null {
  const t = sinAcentos(s.toLowerCase().trim()).replace(/\.$/, '')
  return ABREV.find(([re]) => re.test(t))?.[1] ?? null
}

function hora(s: string): string | null {
  const m = sinAcentos(s.toLowerCase().trim()).match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm|a\.m\.|p\.m\.|hrs?|h)?$/)
  if (!m) return null
  let h = Number(m[1])
  const min = Number(m[2] ?? '0')
  const suf = (m[3] ?? '').replace(/\./g, '')
  if (suf === 'pm' && h < 12) h += 12
  if (suf === 'am' && h === 12) h = 0
  if (h === 24 && min === 0) return '23:59'
  if (h > 23 || min > 59) return null
  return `${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')}`
}

/**
 * "Lun-Vie 13:00-22:00; Sáb y Dom 12:00-23:00; Mar cerrado". También acepta "a" en lugar de guion
 * ("lunes a viernes de 1pm a 10pm") y "24 horas". Los días que no aparecen quedan cerrados.
 */
export function parseHorario(texto: string): { horario: Horario; errores: ErrorAlta[] } {
  const horario: Horario = {
    alwaysOpen: false,
    timezone: 'America/Mexico_City',
    schedule: DIAS.map((label, day) => ({ day, label, open: null, close: null })),
  }
  const errores: ErrorAlta[] = []
  const t = (texto || '').trim()
  if (!t) { errores.push({ campo: 'horario', mensaje: 'Falta el horario.' }); return { horario, errores } }
  if (/24\s*h(oras|rs)?|todo el dia|siempre abierto/i.test(sinAcentos(t)) && !/\d{1,2}\s*[-a]\s*\d/.test(t.replace(/24\s*h\w*/i, ''))) {
    horario.alwaysOpen = true
    return { horario, errores }
  }
  for (const tramo of t.split(/[;\n]+/).map(x => x.trim()).filter(Boolean)) {
    const m = tramo.match(/^(.*?)(?:\s+de)?\s+(\d{1,2}(?::\d{2})?\s*(?:a\.?m\.?|p\.?m\.?|hrs?|h)?)\s*(?:-|–|a)\s*(\d{1,2}(?::\d{2})?\s*(?:a\.?m\.?|p\.?m\.?|hrs?|h)?)\s*$/i)
    const cerrado = /cerrado/i.test(tramo)
    const parteDias = cerrado ? tramo.replace(/cerrado/i, '').trim() : m?.[1] ?? ''
    const dias = expandirDias(parteDias)
    if (!dias.length) { errores.push({ campo: 'horario', mensaje: `No entendí los días en "${tramo}".` }); continue }
    if (cerrado) { dias.forEach(d => { horario.schedule[d].open = null; horario.schedule[d].close = null }); continue }
    const abre = m ? hora(m[2]) : null
    const cierra = m ? hora(m[3]) : null
    if (!abre || !cierra) { errores.push({ campo: 'horario', mensaje: `No entendí las horas en "${tramo}".` }); continue }
    dias.forEach(d => { horario.schedule[d].open = abre; horario.schedule[d].close = cierra })
  }
  if (!errores.length && horario.schedule.every(d => !d.open)) {
    errores.push({ campo: 'horario', mensaje: 'El horario deja todos los días cerrados.' })
  }
  return { horario, errores }
}

function expandirDias(s: string): number[] {
  const t = sinAcentos(s.toLowerCase()).replace(/\bde\b/g, ' ').trim()
  if (!t) return []
  if (/todos|diario|toda la semana/.test(t)) return [0, 1, 2, 3, 4, 5, 6]
  const out = new Set<number>()
  for (const pieza of t.split(/,|\by\b|\be\b/).map(x => x.trim()).filter(Boolean)) {
    const rango = pieza.split(/\s*(?:-|–|\ba\b)\s*/).filter(Boolean)
    if (rango.length === 2) {
      const a = dia(rango[0])
      const b = dia(rango[1])
      if (a === null || b === null) return []
      for (let d = a; ; d = (d + 1) % 7) { out.add(d); if (d === b) break }
    } else {
      const d = dia(pieza)
      if (d === null) return []
      out.add(d)
    }
  }
  return [...out]
}

// ---------------------------------------------------------------------------
// Alta completa

const PLANES: PlanId[] = ['recoger', 'entrega', 'hechoparati']

export function provisionar(s: SolicitudAlta): ResultadoAlta {
  const errores: ErrorAlta[] = []
  const avisos: string[] = []
  const pendientes: string[] = []

  const negocioNombre = (s.negocio || '').trim()
  if (!negocioNombre) errores.push({ campo: 'negocio', mensaje: 'Falta el nombre del negocio.' })

  const slug = slugify(s.subdominio?.trim() || negocioNombre)
  const motivo = validarSubdominio(slug)
  if (motivo) errores.push({ campo: 'subdominio', mensaje: motivo })

  const plan = PLANES.includes(s.plan as PlanId) ? (s.plan as PlanId) : null
  if (!plan) errores.push({ campo: 'plan', mensaje: `Plan "${s.plan}" no existe.` })
  if (plan === 'hechoparati') avisos.push('Plan Hecho para ti: incluye diseño y captura por Axel; esta alta solo arma la base.')

  const whatsapp = normalizarWhatsapp(s.whatsapp)
  if (!whatsapp) errores.push({ campo: 'whatsapp', mensaje: 'El WhatsApp debe tener 10 dígitos de México.' })
  if (!correoValido(s.correo)) errores.push({ campo: 'correo', mensaje: 'El correo no es válido.' })
  if (!(s.direccion || '').trim()) errores.push({ campo: 'direccion', mensaje: 'Falta la dirección del local.' })

  const telefonoDigitos = (s.telefono || '').replace(/\D/g, '')
  const telefono = telefonoDigitos.length >= 10 ? `+52 ${telefonoDigitos.slice(-10).replace(/(\d{2})(\d{4})(\d{4})/, '$1 $2 $3')}` : whatsapp ? `+52 ${whatsapp.slice(2).replace(/(\d{2})(\d{4})(\d{4})/, '$1 $2 $3')}` : ''

  const { horario, errores: errH } = parseHorario(s.horario)
  errores.push(...errH)
  const { menu, errores: errM, avisos: avM } = menuDesdeCsv(s.menuCsv)
  errores.push(...errM)
  avisos.push(...avM)

  const httpsONada = (u?: string) => (u && /^https:\/\//i.test(u.trim()) ? u.trim() : undefined)
  const social = { instagram: httpsONada(s.instagram), facebook: httpsONada(s.facebook), tiktok: httpsONada(s.tiktok) }
  for (const [k, v] of Object.entries({ instagram: s.instagram, facebook: s.facebook, tiktok: s.tiktok })) {
    if (v && !httpsONada(v)) avisos.push(`El enlace de ${k} no empieza con https://; se dejó fuera.`)
    if (!v) delete social[k as keyof typeof social]
    else if (!httpsONada(v)) delete social[k as keyof typeof social]
  }

  const negocio: Negocio = {
    name: negocioNombre,
    tagline: (s.eslogan || '').trim() || (s.giro ? `${s.giro} · pide en línea` : 'Pide en línea'),
    description: (s.descripcion || '').trim(),
    address: (s.direccion || '').trim(),
    phone: telefono,
    legalName: (s.razonSocial || '').trim(),
    privacyPhone: telefono,
    whatsapp: whatsapp ?? '',
    email: (s.correo || '').trim(),
    social,
    gallery: menu.products.filter(p => p.image).slice(0, 3).map(p => p.image as string),
  }

  const logoUrl = /^https:\/\//i.test((s.logo || '').trim()) ? (s.logo as string).trim() : null
  if (s.logo && !logoUrl) avisos.push('El logo no llegó como dirección https; se dejó fuera.')
  const extension = logoUrl ? (/\.(png|jpe?g|webp|svg)(\?|$)/i.exec(logoUrl)?.[1]?.toLowerCase().replace('jpeg', 'jpg') ?? 'png') : null
  const color = hexValido(s.color)
  if (s.color && !color) avisos.push(`El color "${s.color}" no es un hex válido; se usa la paleta original.`)
  if (color && paletaDesde(color).ajustado) avisos.push(`El color ${color} se aclaró un poco para que se lea sobre el fondo oscuro.`)
  const marca: Marca = {
    logo: logoUrl ? { src: `/images/brand/logo.${extension}`, alt: negocioNombre } : null,
    color,
    titulo: negocioNombre ? `${negocioNombre} — Pide en línea` : null,
    kit: { cupon: { codigo: 'PIDEDIRECTO', descuentoPct: 10 } },
  }
  if (!logoUrl) pendientes.push('Logo del restaurante (mientras tanto se muestra su nombre en el cartel y el de Vaquero en el menú)')

  if (!negocio.legalName) pendientes.push('Razón social para el aviso de privacidad')
  if (!negocio.description) pendientes.push('Descripción del negocio para la página Nosotros')
  if (!negocio.gallery.length) pendientes.push('Fotos del local o de los productos')
  pendientes.push('Ubicación en el mapa (se confirma desde el panel)')
  if (plan === 'entrega' || plan === 'hechoparati') pendientes.push('Zonas y costo de envío (panel > Envío)')
  pendientes.push('Cuenta de Mercado Pago del restaurante conectada para cobrar en línea')

  return {
    marca,
    logoUrl,
    slug,
    subdominio: `${slug}.axrobles.com`,
    plan,
    negocio,
    horario,
    menu,
    aceptaWhatsapp: siONo(s.aceptaWhatsapp),
    errores,
    avisos,
    pendientes,
    listo: errores.length === 0,
  }
}

/** Acepta la solicitud tal cual o el envío exportado de un formulario de Netlify ({ data: {...} }). */
export function solicitudDesdeJson(json: unknown): SolicitudAlta {
  const o = (json && typeof json === 'object' ? json : {}) as Record<string, unknown>
  const d = (o.data && typeof o.data === 'object' ? o.data : o) as Record<string, unknown>
  const str = (k: string) => (typeof d[k] === 'string' ? (d[k] as string) : '')
  return {
    negocio: str('negocio'), plan: str('plan'), subdominio: str('subdominio'), giro: str('giro'),
    eslogan: str('eslogan'), descripcion: str('descripcion'), direccion: str('direccion'),
    whatsapp: str('whatsapp'), telefono: str('telefono'), correo: str('correo'), razonSocial: str('razonSocial'),
    instagram: str('instagram'), facebook: str('facebook'), tiktok: str('tiktok'),
    horario: str('horario'), menuCsv: str('menuCsv'),
    aceptaWhatsapp: typeof d.aceptaWhatsapp === 'boolean' ? (d.aceptaWhatsapp as boolean) : str('aceptaWhatsapp'),
    // Netlify entrega los archivos como { url, filename, ... }; también se acepta la URL directa.
    logo: str('logo') || (d.logo && typeof d.logo === 'object' && typeof (d.logo as { url?: unknown }).url === 'string' ? (d.logo as { url: string }).url : ''),
    color: str('color'),
  }
}

/** Reporte legible del alta, para el correo de bienvenida o para revisar a mano si algo falló. */
export function reporteAlta(r: ResultadoAlta): string {
  const l: string[] = []
  l.push(`# Alta de ${r.negocio.name || '(sin nombre)'}`)
  l.push('')
  l.push(r.listo ? `Lista para crear en ${r.subdominio}.` : `No se puede crear todavía: ${r.errores.length} error(es).`)
  l.push('')
  l.push(`- Plan: ${r.plan ?? 'sin plan'}`)
  l.push(`- Productos: ${r.menu.products.length} en ${r.menu.categories.length - 1} categoría(s)`)
  l.push(`- Abierto: ${r.horario.alwaysOpen ? '24 horas' : r.horario.schedule.filter(d => d.open).map(d => `${d.label.slice(0, 3)} ${d.open}-${d.close}`).join(', ')}`)
  l.push(`- Acepta mensajes por WhatsApp: ${r.aceptaWhatsapp ? 'sí' : 'no'}`)
  if (r.errores.length) {
    l.push('', '## Errores')
    r.errores.forEach(e => l.push(`- ${e.fila ? `Fila ${e.fila}, ` : ''}${e.campo}: ${e.mensaje}`))
  }
  if (r.avisos.length) {
    l.push('', '## Avisos')
    r.avisos.forEach(a => l.push(`- ${a}`))
  }
  l.push('', '## Pendiente para lanzar')
  r.pendientes.forEach(p => l.push(`- ${p}`))
  return l.join('\n') + '\n'
}
