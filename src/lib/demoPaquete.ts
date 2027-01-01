/**
 * Demos por prospecto en el sitio de demos (solo con NEXT_PUBLIC_DEMO_MODE=1).
 *
 * AxOps publica un "paquete" por demo en su tabla `demos_publicados` (proyecto Supabase de AxOps). Este sitio lo lee en el servidor al abrir
 * /d/<clave>, con una llave secreta que solo vive en el servidor (variables DEMOS_SUPABASE_URL y DEMOS_SUPABASE_SECRET_KEY; a propósito NO
 * empiezan con NEXT_PUBLIC_, así que la app sigue guardando los pedidos en el navegador y no toca esa base para nada más).
 *
 * El formato (v: 1) es un contrato con AxOps (lib/demoPublicar.ts). Todo lo que llega se valida y se recorta: lo que no cumple se descarta.
 */
import { esGiroPlaceholder, type GiroPlaceholder } from '@/lib/placeholders'
import { hexValido } from '@/lib/brand'
import { esHeroServicios, type HeroServicios } from '@/lib/heros'
import { estiloValido, FORMAS, TIPOGRAFIAS, type EstiloId, type PerfilMarca } from '@/lib/estilos'
import { limpiarNotas } from '@/lib/textoPublico'
import { GIROS } from '@/lib/giros'
import type { MenuData } from '@/types/menu'

export type GiroDemo = (typeof GIROS)[number]['id']

export const CANALES_HOY = ['apps', 'whatsapp', 'ninguno'] as const
export type CanalHoy = (typeof CANALES_HOY)[number]

export interface PaqueteDemo {
  /** 1 = menú de muestra del giro (piel compilada); 2 = menú propio del negocio dentro del paquete */
  v: 1 | 2
  nombre: string
  /** Giro en el que abre el demo del prospecto (las demás partes del paquete no cambian). Sin él: el de alitas de la raíz. */
  giro: GiroDemo
  /** #RRGGBB */
  color: string
  /** data URL de una imagen PNG/JPEG/WebP */
  logo: string
  historia: string
  ficha: { vende: string; direccion: string; horario: string }
  fotos: { url: string; descripcion: string }[]
  /** Logo para fondos claros (data URL); se usa cuando hay estilo claro. */
  logoClaro?: string
  /** Demo nuevo con el recorrido guiado: al terminar el pedido de prueba, un botón lleva al Panel con ese pedido y de ahí al Repartidor. Los demos anteriores no lo traen. */
  guiaPanel?: true
  /** Cómo pide hoy el negocio (lo marca quien arma el demo). Sin dato no hay recuadro de valor. */
  canal?: CanalHoy
  /** Hasta cuándo está disponible la muestra (fecha ISO). Solo en demos publicados: la vista previa no la trae. */
  vence?: string
  /** Partes de ejemplo (simuladas) porque no se encontraron los datos reales del negocio: el demo lo dice abiertamente. */
  simulado?: { menu?: true; textos?: true }
  /** Marca leída del negocio (colores, fondo, carácter de su letra y formas) para un estilo a su medida; sin ella, el estilo sale del giro. */
  perfil?: PerfilMarca
  /** Solo en la vista previa (nunca viene de la base): el logo va dentro del paquete y no se pide a /api/demo/logo. */
  previa?: boolean
  /** Estilo visual claro del demo; sin él, la paleta oscura de siempre. */
  estilo?: EstiloId
  /** Solo v2: menú propio del negocio (categorías, platillos con precio y foto, opciones). */
  menu?: MenuData
  /** Solo v2: el menú es parcial (menos de 6 platillos con precio): el demo lo avisa. */
  menuParcial?: boolean
}

export const COOKIE_DEMO = 'ax_demo'

/** Ruta del demo de cada giro (la del giro de alitas es la raíz). */
export const rutaDeGiro = (giro: GiroDemo): string => GIROS.find(g => g.id === giro)?.ruta ?? '/'
const giroValido = (v: unknown): GiroDemo => GIROS.find(g => g.id === v)?.id ?? 'vaquero'
const MAX_LOGO_BYTES = 400_000
const MAX_FOTOS = 6

const texto = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
const obj = (v: unknown): Record<string, unknown> => (v && typeof v === 'object' ? (v as Record<string, unknown>) : {})

/** La clave de la liga: larga y al azar; cualquier otra cosa se rechaza sin consultar nada. */
export const claveValida = (s: unknown): s is string => typeof s === 'string' && /^[a-z0-9]{12,40}$/.test(s)

/** Dirección pública de un logo en el bucket demo-fotos de Supabase (AxOps lo sube ahí: `<prospecto>/logo-<hash>.<ext>`). Ninguna otra dirección se acepta. */
const LOGO_EN_STORAGE = /^https:\/\/[a-z0-9-]{8,40}\.supabase\.co\/storage\/v1\/object\/public\/demo-fotos\/[A-Za-z0-9_-]+\/logo-[a-f0-9]{16}\.(?:png|jpg|webp)$/
export const logoEsUrl = (v: string): boolean => LOGO_EN_STORAGE.test(v)

/** Logo válido: PNG/JPEG/WebP en data URL y de tamaño razonable, o la dirección de un logo ya subido a Storage. (SVG no: podría traer scripts.) */
export function logoValido(valor: string): boolean {
  if (logoEsUrl(valor)) return true
  const m = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(valor)
  return !!m && Math.floor((m[2].length * 3) / 4) <= MAX_LOGO_BYTES
}


const MAX_CATEGORIAS = 12
const MAX_PRODUCTOS = 120
const MAX_GRUPOS = 12
const MAX_OPCIONES = 24
const slug = (v: unknown, max = 60) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
const idValido = (v: string) => /^[a-z0-9][a-z0-9-]{0,59}$/.test(v)
const precioValido = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= 5000
/** Foto de un platillo: del banco de muestra del sitio, o https (se usa dentro de <img>, nunca se ejecuta). */
const fotoValida = (v: unknown): string | null =>
  typeof v === 'string' && (/^\/images\/muestra\/[a-z0-9-]+\.webp$/.test(v) || /^https:\/\/[^\s"'<>]{1,580}$/i.test(v)) ? v : null

/** Valida y recorta el menú propio de un demo (v2). Devuelve null si no sirve (sin platillos válidos). Lo que no cumple se descarta. */
export function sanearMenu(raw: unknown): MenuData | null {
  const m = obj(raw)
  const categories = (Array.isArray(m.categories) ? m.categories : []).slice(0, MAX_CATEGORIAS + 1).map(c => {
    const o = obj(c); return { id: slug(o.id), label: slug(o.label, 60), emoji: slug(o.emoji, 8) || '🍽️' }
  }).filter(c => idValido(c.id) && c.label)
  const variants: MenuData['variants'] = {}
  for (const [id, g] of Object.entries(obj(m.variants)).slice(0, MAX_GRUPOS)) {
    const o = obj(g)
    const options = (Array.isArray(o.options) ? o.options : []).slice(0, MAX_OPCIONES).map(x => {
      const q = obj(x); return { id: slug(q.id), label: slug(q.label, 60), price: q.price }
    }).filter((x): x is { id: string; label: string; price: number } => idValido(x.id) && !!x.label && precioValido(x.price))
    if (!idValido(id) || !slug(o.label, 60) || options.length === 0) continue
    variants[id] = { label: slug(o.label, 60), required: o.required === true, multi: o.multi === true, options }
  }
  const ids = new Set(categories.map(c => c.id))
  const vistos = new Set<string>()
  const products = (Array.isArray(m.products) ? m.products : []).slice(0, MAX_PRODUCTOS).map(x => {
    const o = obj(x)
    return {
      id: slug(o.id), categoryId: slug(o.categoryId), name: slug(o.name, 80), description: slug(o.description, 320),
      price: o.price, available: o.available !== false, featured: o.featured === true,
      variantGroups: (Array.isArray(o.variantGroups) ? o.variantGroups : []).filter((g): g is string => typeof g === 'string' && g in variants),
      image: fotoValida(o.image),
    }
  }).filter((p): p is typeof p & { price: number } => {
    if (!idValido(p.id) || vistos.has(p.id) || !p.name || !ids.has(p.categoryId) || !precioValido(p.price)) return false
    vistos.add(p.id); return true
  })
  if (products.length === 0) return null
  const conPlatillos = new Set(products.map(p => p.categoryId))
  const cats = categories.filter(c => c.id === 'todos' || conPlatillos.has(c.id))
  if (!cats.some(c => c.id === 'todos')) cats.unshift({ id: 'todos', label: 'Todos', emoji: '🍽️' })
  return { categories: cats.slice(0, MAX_CATEGORIAS), variants, products }
}

/** Perfil de marca validado: solo valores conocidos; lo que no cumple se descarta (y el demo cae al estilo por giro). */
function perfilDe(v: unknown): { perfil?: PerfilMarca } {
  const o = obj(v)
  const fondo = o.fondo === 'claro' || o.fondo === 'oscuro' ? o.fondo : null
  const fuente = ['logo', 'sitio', 'logo+sitio', 'giro'].includes(o.fuente as string) ? (o.fuente as PerfilMarca['fuente']) : null
  if (!fondo || !fuente) return {}
  const tipografia = (TIPOGRAFIAS as readonly string[]).includes(o.tipografia as string) ? (o.tipografia as PerfilMarca['tipografia']) : undefined
  const formas = (FORMAS as readonly string[]).includes(o.formas as string) ? (o.formas as PerfilMarca['formas']) : undefined
  const color2 = hexValido(typeof o.color2 === 'string' ? o.color2 : null) ?? undefined
  return { perfil: { fuente, fondo, ...(color2 ? { color2 } : {}), ...(tipografia ? { tipografia } : {}), ...(formas ? { formas } : {}) } }
}

/** Solo se aceptan los dos avisos conocidos, y solo si valen exactamente true. */
function simuladoDe(v: unknown): { simulado?: { menu?: true; textos?: true } } {
  const o = obj(v), menu = o.menu === true, textos = o.textos === true
  return menu || textos ? { simulado: { ...(menu ? { menu: true as const } : {}), ...(textos ? { textos: true as const } : {}) } } : {}
}

/** Convierte lo que llegó de la base en un paquete seguro, o null si no sirve (formato, color o logo inválidos). */
export function sanearPaquete(raw: unknown): PaqueteDemo | null {
  const r = obj(raw)
  if (r.v !== 1 && r.v !== 2) return null
  const nombre = texto(r.nombre, 80)
  const color = hexValido(typeof r.color === 'string' ? r.color : null)
  const logo = typeof r.logo === 'string' ? r.logo.trim() : ''
  if (!nombre || !color || !logoValido(logo)) return null
  const f = obj(r.ficha)
  const fotos = (Array.isArray(r.fotos) ? r.fotos : [])
    .map(x => ({ url: texto(obj(x).url, 600), descripcion: texto(obj(x).descripcion, 160) }))
    .filter(x => /^https:\/\/[^\s"'<>]+$/i.test(x.url))
    .slice(0, MAX_FOTOS)
  const menu = r.v === 2 ? sanearMenu(r.menu) : null
  if (r.v === 2 && !menu) return null // un paquete v2 sin menú válido no se muestra (no se mezcla con un menú de muestra)
  return {
    v: menu ? 2 : 1,
    giro: menu ? 'base' : giroValido(r.giro),
    nombre,
    color,
    logo,
    // Ninguna nota interna de investigación llega al demo: se limpian aquí aunque el paquete ya publicado las traiga.
    historia: limpiarNotas(texto(r.historia, 700), false),
    ficha: { vende: limpiarNotas(texto(f.vende, 240)), direccion: limpiarNotas(texto(f.direccion, 240)), horario: limpiarNotas(texto(f.horario, 240)) },
    fotos,
    ...(r.guiaPanel === true ? { guiaPanel: true as const } : {}),
    ...((CANALES_HOY as readonly string[]).includes(r.canal as string) ? { canal: r.canal as CanalHoy } : {}),
    ...(typeof r.vence === 'string' && r.vence.length <= 40 && !Number.isNaN(Date.parse(r.vence)) ? { vence: r.vence } : {}),
    ...simuladoDe(r.simulado),
    ...perfilDe(r.perfil),
    ...(typeof r.logoClaro === 'string' && logoValido(r.logoClaro.trim()) ? { logoClaro: r.logoClaro.trim() } : {}),
    ...(estiloValido(r.estilo) ? { estilo: estiloValido(r.estilo)! } : {}),
    ...(menu ? { menu } : {}),
    ...(menu && r.menuParcial === true ? { menuParcial: true } : {}),
  }
}

/** Fotos de productos de una tienda de demo: solo las que AxOps guardó en el bucket demo-fotos (`<prospecto>/<archivo>.webp|jpg|png`). Ninguna otra dirección se acepta. */
const FOTO_PRODUCTO = /^https:\/\/[a-z0-9-]{8,40}\.supabase\.co\/storage\/v1\/object\/public\/demo-fotos\/[A-Za-z0-9_-]+\/[A-Za-z0-9._-]{1,80}\.(?:png|jpg|webp)$/

export const NIVELES_TIENDA = ['A', 'B', 'C'] as const
export type NivelTienda = (typeof NIVELES_TIENDA)[number]
export interface ProductoTiendaPaquete { id: string; coleccion: string; nombre: string; descripcion: string; precio: number; ejemplo: boolean; foto: string | null }
/**
 * Paquete de una TIENDA de demo (v: 3): lo que ve el prospecto en /t/<clave>. Contrato con AxOps (lib/tiendaDemo.ts y, en la Fase 4, lib/demoPublicar.ts).
 * Nivel A = todos los productos son de ejemplo; B = reales encontrados y ejemplos para completar; C = los que mandó el negocio y ejemplos para completar.
 * Sin fuentes internas, sin teléfono y sin correo. Todo se valida y se recorta aquí.
 */
export interface PaqueteTienda {
  v: 3
  tipo: 'tienda'
  nombre: string
  color: string
  logo: string
  logoClaro?: string
  /** El logo es el propio nombre del negocio en texto: no se repite el nombre al lado. */
  logoTexto?: boolean
  historia: string
  ficha: { vende: string; direccion: string; horario: string }
  nivel: NivelTienda
  /** Carácter de la marca (de su logo y su sitio): la letra de los títulos y un segundo color. Opcional. */
  perfil?: { tipografia?: (typeof TIPOGRAFIAS_TIENDA)[number]; color2?: string }
  /** Fondo de la tienda: beige (el predeterminado), blanco o negro (modo oscuro). */
  fondo?: (typeof FONDOS_TIENDA)[number]
  /** Giro de la foto de muestra para los productos sin foto real (solo si el negocio lo admite). Sin él, esos productos llevan el recuadro "Aquí va la foto real de tu producto". */
  placeholder?: GiroPlaceholder
  /** Portada con una foto REAL del negocio (guardada en el bucket demo-fotos). Si viene, sustituye a la portada genérica de muestra. */
  portada?: string
  /** Tipo de producto (joyeria, ropa…), solo para el lema de la tienda. */
  tipoProducto: string
  colecciones: { id: string; nombre: string }[]
  productos: ProductoTiendaPaquete[]
  /** Botón "Quiero una tienda así": texto y dirección https (normalmente el WhatsApp de AX Robles). */
  cta?: { texto: string; url: string }
  vence?: string
}
const MAX_COLECCIONES_TIENDA = 12
const MAX_PRODUCTOS_TIENDA = 60
export const TIPOGRAFIAS_TIENDA = ['formal', 'rustica', 'moderna', 'condensada'] as const
export const FONDOS_TIENDA = ['beige', 'blanco', 'negro'] as const
/** Temas de la página de servicios: carbón (el de siempre, oscuro), marfil (claro) y medianoche (azul oscuro). */
export const TEMAS_SERVICIOS = ['carbon', 'marfil', 'medianoche'] as const
export type TemaServicios = (typeof TEMAS_SERVICIOS)[number]
const TIPOS_PRODUCTO = ['joyeria', 'ropa', 'belleza', 'hogar', 'artesanias', 'mascotas', 'otros']

/** Convierte lo que llegó de la base en un paquete de tienda seguro, o null si no sirve (formato, color, logo o productos inválidos). */
export function sanearTienda(raw: unknown): PaqueteTienda | null {
  const r = obj(raw)
  if (r.v !== 3 || r.tipo !== 'tienda') return null
  const nombre = texto(r.nombre, 80)
  const color = hexValido(typeof r.color === 'string' ? r.color : null)
  const logo = typeof r.logo === 'string' ? r.logo.trim() : ''
  if (!nombre || !color || !logoValido(logo)) return null
  const nivel = (NIVELES_TIENDA as readonly string[]).includes(r.nivel as string) ? (r.nivel as NivelTienda) : null
  if (!nivel) return null
  const colecciones: PaqueteTienda['colecciones'] = []
  for (const c of (Array.isArray(r.colecciones) ? r.colecciones : []).slice(0, MAX_COLECCIONES_TIENDA)) {
    const id = slug(obj(c).id), n = texto(obj(c).nombre, 60)
    if (idValido(id) && n && !colecciones.some(x => x.id === id)) colecciones.push({ id, nombre: n })
  }
  const productos: ProductoTiendaPaquete[] = [], ids = new Set<string>()
  for (const x of Array.isArray(r.productos) ? r.productos : []) {
    if (productos.length >= MAX_PRODUCTOS_TIENDA) break
    const o = obj(x), id = slug(o.id), coleccion = slug(o.coleccion), n = texto(o.nombre, 80)
    const precio = o.precio
    if (!idValido(id) || ids.has(id) || !colecciones.some(c => c.id === coleccion) || !n) continue
    if (typeof precio !== 'number' || !Number.isInteger(precio) || precio < 10 || precio > 50_000) continue
    ids.add(id)
    productos.push({ id, coleccion, nombre: n, descripcion: limpiarNotas(texto(o.descripcion, 300), false), precio, ejemplo: o.ejemplo !== false, foto: typeof o.foto === 'string' && FOTO_PRODUCTO.test(o.foto) ? o.foto : null })
  }
  if (!productos.length) return null
  const usadas = new Set(productos.map(p => p.coleccion))
  const f = obj(r.ficha)
  const pf = obj(r.perfil), tipografia = (TIPOGRAFIAS_TIENDA as readonly string[]).includes(pf.tipografia as string) ? (pf.tipografia as (typeof TIPOGRAFIAS_TIENDA)[number]) : undefined
  const color2 = hexValido(typeof pf.color2 === 'string' ? pf.color2 : null) ?? undefined
  const perfil = tipografia || color2 ? { ...(tipografia ? { tipografia } : {}), ...(color2 ? { color2 } : {}) } : null
  const cta = obj(r.cta), ctaTexto = texto(cta.texto, 60), ctaUrl = typeof cta.url === 'string' ? cta.url.trim() : ''
  return {
    v: 3,
    tipo: 'tienda',
    nombre,
    color,
    logo,
    ...(typeof r.logoClaro === 'string' && logoValido(r.logoClaro.trim()) ? { logoClaro: r.logoClaro.trim() } : {}),
    ...(r.logoTexto === true ? { logoTexto: true } : {}),
    historia: limpiarNotas(texto(r.historia, 700), false),
    ficha: { vende: limpiarNotas(texto(f.vende, 240)), direccion: limpiarNotas(texto(f.direccion, 240)), horario: limpiarNotas(texto(f.horario, 240)) },
    nivel,
    ...(perfil ? { perfil } : {}),
    fondo: (FONDOS_TIENDA as readonly string[]).includes(r.fondo as string) ? (r.fondo as (typeof FONDOS_TIENDA)[number]) : 'beige',
    ...(esGiroPlaceholder(r.placeholder) ? { placeholder: r.placeholder } : {}),
    ...(typeof r.portada === 'string' && FOTO_PRODUCTO.test(r.portada) ? { portada: r.portada } : {}),
    tipoProducto: TIPOS_PRODUCTO.includes(r.tipoProducto as string) ? (r.tipoProducto as string) : 'otros',
    colecciones: colecciones.filter(c => usadas.has(c.id)),
    productos,
    ...(ctaTexto && /^https:\/\/[^\s"'<>]{4,300}$/i.test(ctaUrl) ? { cta: { texto: ctaTexto, url: ctaUrl } } : {}),
    ...(typeof r.vence === 'string' && r.vence.length <= 40 && !Number.isNaN(Date.parse(r.vence)) ? { vence: r.vence } : {}),
  }
}

export const TIPOS_SERVICIO = ['legal', 'contable', 'salud', 'arquitectura', 'otros'] as const
export type TipoServicio = (typeof TIPOS_SERVICIO)[number]
export const SLOTS_FOTO_SERVICIOS = ['portada', 'biblioteca', 'fachada'] as const
/**
 * Paquete de una PÁGINA DE SERVICIOS de demo (v: 4): despachos, contadores, consultorios, arquitectos… Lo que ve el prospecto en /p/<clave>.
 * Contrato con AxOps (lib/demoPublicar.ts `paqueteServicios`). Sin testimonios, sin cifras ni promesas de resultados, sin teléfono ni correo del negocio.
 * Las fotos son opcionales: donde no hay foto real, la página dibuja el recuadro «Foto de muestra».
 */
export interface PaqueteServicios {
  v: 4
  tipo: 'servicios'
  nombre: string
  color: string
  /** Logo del negocio; vacío = el nombre se dibuja como logotipo de texto. */
  logo: string
  /** Logo para el tema claro (marfil); la página usa `logo` en los temas oscuros. */
  logoClaro?: string
  logoTexto?: boolean
  giro: TipoServicio
  ciudad: string
  perfil?: { tipografia?: (typeof TIPOGRAFIAS_TIENDA)[number] }
  /** Tema de la página (carbón si no viene). */
  tema?: TemaServicios
  historia: string
  servicios: { nombre: string; texto: string }[]
  ficha: { direccion: string; horario: string }
  fotos: Partial<Record<(typeof SLOTS_FOTO_SERVICIOS)[number], string>>
  /** Portadas genéricas de este giro (de muestra) para los lugares sin foto real. */
  heroGiro?: HeroServicios
  cta?: { texto: string; url: string }
  vence?: string
}
const MAX_SERVICIOS = 8
/** Convierte lo que llegó de la base en un paquete de servicios seguro, o null si no sirve. */
export function sanearServicios(raw: unknown): PaqueteServicios | null {
  const r = obj(raw)
  if (r.v !== 4 || r.tipo !== 'servicios') return null
  const nombre = texto(r.nombre, 80), color = hexValido(typeof r.color === 'string' ? r.color : null)
  const logo = typeof r.logo === 'string' ? r.logo.trim() : ''
  if (!nombre || !color || (logo && !logoValido(logo))) return null
  const servicios: PaqueteServicios['servicios'] = []
  for (const x of (Array.isArray(r.servicios) ? r.servicios : []).slice(0, MAX_SERVICIOS)) {
    const o = obj(x), n = texto(o.nombre, 60)
    if (n && !servicios.some(s => s.nombre === n)) servicios.push({ nombre: n, texto: limpiarNotas(texto(o.texto, 200), false) })
  }
  if (!servicios.length) return null
  const f = obj(r.ficha), fo = obj(r.fotos), fotos: PaqueteServicios['fotos'] = {}
  for (const k of SLOTS_FOTO_SERVICIOS) if (typeof fo[k] === 'string' && FOTO_PRODUCTO.test(fo[k] as string)) fotos[k] = fo[k] as string
  const pf = obj(r.perfil), tipografia = (TIPOGRAFIAS_TIENDA as readonly string[]).includes(pf.tipografia as string) ? (pf.tipografia as (typeof TIPOGRAFIAS_TIENDA)[number]) : undefined
  const cta = obj(r.cta), ctaTexto = texto(cta.texto, 60), ctaUrl = typeof cta.url === 'string' ? cta.url.trim() : ''
  return {
    v: 4, tipo: 'servicios', nombre, color, logo,
    ...(logo && typeof r.logoClaro === 'string' && logoValido(r.logoClaro.trim()) ? { logoClaro: r.logoClaro.trim() } : {}),
    ...(r.logoTexto === true && logo ? { logoTexto: true } : {}),
    giro: (TIPOS_SERVICIO as readonly string[]).includes(r.giro as string) ? (r.giro as TipoServicio) : 'otros',
    ciudad: limpiarNotas(texto(r.ciudad, 60), false),
    ...(tipografia ? { perfil: { tipografia } } : {}),
    ...((TEMAS_SERVICIOS as readonly string[]).includes(r.tema as string) && r.tema !== 'carbon' ? { tema: r.tema as TemaServicios } : {}),
    historia: limpiarNotas(texto(r.historia, 500), false),
    servicios,
    ficha: { direccion: limpiarNotas(texto(f.direccion, 240)), horario: limpiarNotas(texto(f.horario, 240)) },
    fotos,
    ...(esHeroServicios(r.heroGiro) ? { heroGiro: r.heroGiro } : {}),
    ...(ctaTexto && /^https:\/\/[^\s"'<>]{4,300}$/i.test(ctaUrl) ? { cta: { texto: ctaTexto, url: ctaUrl } } : {}),
    ...(typeof r.vence === 'string' && r.vence.length <= 40 && !Number.isNaN(Date.parse(r.vence)) ? { vence: r.vence } : {}),
  }
}

export type PaqueteCualquiera = { tipo: 'menu'; paquete: PaqueteDemo } | { tipo: 'tienda'; paquete: PaqueteTienda } | { tipo: 'servicios'; paquete: PaqueteServicios }
/** Un paquete publicado puede ser un menú (v: 1 o 2), una tienda (v: 3) o una página de servicios (v: 4). */
export function sanearCualquiera(raw: unknown): PaqueteCualquiera | null {
  if (obj(raw).v === 3) { const t = sanearTienda(raw); return t ? { tipo: 'tienda', paquete: t } : null }
  if (obj(raw).v === 4) { const t = sanearServicios(raw); return t ? { tipo: 'servicios', paquete: t } : null }
  const m = sanearPaquete(raw)
  return m ? { tipo: 'menu', paquete: m } : null
}

/** Los demos publicados antes de que el paquete llevara su fecha de vencimiento la tienen en la base (`expira`): se usa esa, para que también tengan bienvenida, cierre y aviso de vigencia. */
export function conVencimiento(dato: PaqueteCualquiera | null, expira: string | undefined): PaqueteCualquiera | null {
  if (!dato || dato.paquete.vence || !expira || Number.isNaN(Date.parse(expira)) || expira.length > 40) return dato
  return { ...dato, paquete: { ...dato.paquete, vence: expira } } as PaqueteCualquiera
}

export type LecturaDemo =
  | { estado: 'ok'; paquete: PaqueteDemo; abiertoVeces: number }
  | { estado: 'no_existe' }
  /** Sin configurar, sin conexión o respuesta inesperada: no se muestra nada, pero no es "no existe". */
  | { estado: 'error' }

/** Lo mismo, pero sin saber de antemano si la clave es de un menú o de una tienda. */
export type LecturaCualquiera =
  | { estado: 'ok'; dato: PaqueteCualquiera; abiertoVeces: number }
  | { estado: 'no_existe' }
  | { estado: 'error' }

function conexion(): { url: string; llave: string } | null {
  const url = (process.env.DEMOS_SUPABASE_URL ?? '').trim().replace(/\/$/, '')
  const llave = (process.env.DEMOS_SUPABASE_SECRET_KEY ?? '').trim()
  return /^https?:\/\/[^\s/]+/.test(url) && llave ? { url, llave } : null
}
const cabeceras = (llave: string) => ({ apikey: llave, Authorization: `Bearer ${llave}`, 'Content-Type': 'application/json' })

/**
 * Sitio de producción de los demos. Los giros (/g/<giro>) son otros despliegues del mismo sitio y NO reciben la llave secreta
 * (solo existe en producción): leen el paquete preguntándole a la raíz, que sí la tiene (ruta /api/demo/paquete/<clave>).
 */
const ORIGEN_DEMOS = () => (process.env.DEMOS_ORIGEN ?? 'https://ax-demos-axrobles.netlify.app').trim().replace(/\/$/, '')

/**
 * Copia en memoria del paquete de cada demo: 5 minutos si existe y 1 si no. Con ella, una visita lee la base UNA vez (al entrar por /d/<clave>) y el resto de sus páginas,
 * el logo y los despliegues por giro reutilizan esa lectura, en lugar de pedir el paquete completo a Supabase en cada página. Un fallo nunca se guarda.
 * Efecto: si retiras o vence un demo, puede seguir viéndose hasta 5 minutos en las instancias que ya lo tenían guardado.
 */
export const TTL_PAQUETE_MS = 5 * 60_000
export const TTL_NO_EXISTE_MS = 60_000
const MAX_EN_MEMORIA = 200
const memoria = new Map<string, { hasta: number; lectura: LecturaCualquiera }>()
export const vaciarMemoriaDePaquetes = () => memoria.clear()

async function conMemoria(clave: string, opts: { fresco?: boolean; ahora?: Date } | undefined, leer: () => Promise<LecturaCualquiera>): Promise<LecturaCualquiera> {
  const usa = !opts?.ahora // con una hora fija (pruebas) no se guarda nada
  if (usa && !opts?.fresco) {
    const g = memoria.get(clave)
    if (g && g.hasta > Date.now()) return g.lectura
  }
  const lectura = await leer()
  if (usa && (lectura.estado === 'ok' || lectura.estado === 'no_existe')) {
    memoria.delete(clave)
    memoria.set(clave, { hasta: Date.now() + (lectura.estado === 'ok' ? TTL_PAQUETE_MS : TTL_NO_EXISTE_MS), lectura })
    if (memoria.size > MAX_EN_MEMORIA) memoria.delete(memoria.keys().next().value as string)
  }
  return lectura
}

async function leerPorOrigen(clave: string): Promise<LecturaCualquiera> {
  try {
    const origen = ORIGEN_DEMOS()
    if (!/^(https:\/\/[^\s/]+|http:\/\/(localhost|127\.0\.0\.1)(:\d+)?)$/.test(origen)) return { estado: 'error' } // https; http solo en tu propia máquina (pruebas locales)
    const res = await fetch(`${origen}/api/demo/paquete/${clave}`, { cache: 'no-store' })
    if (res.status === 404) return { estado: 'no_existe' }
    if (!res.ok) return { estado: 'error' }
    const dato = sanearCualquiera(((await res.json()) as { paquete?: unknown })?.paquete)
    return dato ? { estado: 'ok', dato, abiertoVeces: 0 } : { estado: 'no_existe' }
  } catch {
    return { estado: 'error' }
  }
}

/** Lee un demo vigente (activo y no vencido), sea menú o tienda. Sin la llave secreta (despliegues de giro) lo pide a la raíz del sitio de demos. */
export async function leerDemo(clave: string, ahora?: Date, opts: { fresco?: boolean } = {}): Promise<LecturaCualquiera> {
  const c = conexion()
  if (!claveValida(clave)) return { estado: c ? 'no_existe' : 'error' }
  if (!c) return conMemoria(clave, { ...opts, ahora }, () => leerPorOrigen(clave))
  return leerDemoLocal(clave, c, ahora, opts)
}

/** Lee directo de la base de AxOps (solo donde está la llave secreta). */
export async function leerDemoLocal(clave: string, c = conexion(), ahora?: Date, opts: { fresco?: boolean } = {}): Promise<LecturaCualquiera> {
  if (!c || !claveValida(clave)) return { estado: c ? 'no_existe' : 'error' }
  return conMemoria(clave, { ...opts, ahora }, () => leerBase(clave, c, ahora))
}

/** Solo MENÚS: una clave de tienda cuenta como "no existe" para quien espera un menú (la cookie de un demo de menú nunca apunta a una tienda). */
const soloMenu = (l: LecturaCualquiera): LecturaDemo => (l.estado !== 'ok' ? l : l.dato.tipo === 'menu' ? { estado: 'ok', paquete: l.dato.paquete, abiertoVeces: l.abiertoVeces } : { estado: 'no_existe' })
export async function leerPaquete(clave: string, ahora?: Date, opts: { fresco?: boolean } = {}): Promise<LecturaDemo> { return soloMenu(await leerDemo(clave, ahora, opts)) }
export async function leerPaqueteLocal(clave: string, c = conexion(), ahora?: Date, opts: { fresco?: boolean } = {}): Promise<LecturaDemo> { return soloMenu(await leerDemoLocal(clave, c, ahora, opts)) }

async function leerBase(clave: string, c: NonNullable<ReturnType<typeof conexion>>, ahora?: Date): Promise<LecturaCualquiera> {
  try {
    const q = `clave=eq.${clave}&activo=eq.true&expira=gt.${encodeURIComponent((ahora ?? new Date()).toISOString())}&select=paquete,abierto_veces,expira&limit=1`
    const res = await fetch(`${c.url}/rest/v1/demos_publicados?${q}`, { headers: cabeceras(c.llave), cache: 'no-store' })
    if (!res.ok) return { estado: 'error' }
    const filas = (await res.json()) as { paquete: unknown; abierto_veces?: number; expira?: string }[]
    if (!Array.isArray(filas) || !filas.length) return { estado: 'no_existe' }
    const dato = conVencimiento(sanearCualquiera(filas[0].paquete), filas[0].expira)
    return dato ? { estado: 'ok', dato, abiertoVeces: Number(filas[0].abierto_veces ?? 0) } : { estado: 'no_existe' }
  } catch {
    return { estado: 'error' }
  }
}

/** Cuenta la apertura de la liga (para que AxOps muestre cuántas veces se abrió). No es crítico: si falla, no pasa nada. */
export async function registrarApertura(clave: string, veces: number, ahora: Date = new Date()): Promise<void> {
  const c = conexion()
  if (!c || !claveValida(clave)) return
  try {
    await fetch(`${c.url}/rest/v1/demos_publicados?clave=eq.${clave}`, {
      method: 'PATCH',
      headers: { ...cabeceras(c.llave), Prefer: 'return=minimal' },
      body: JSON.stringify({ abierto_veces: veces + 1, abierto_ultimo: ahora.toISOString() }),
      cache: 'no-store',
    })
  } catch { /* no crítico */ }
}

/** El logo que le toca al estilo: la versión para fondo claro solo en los estilos claros (en el oscuro va el logo original, que suele ser claro). */
export const logoDelPaquete = (p: Pick<PaqueteDemo, 'estilo' | 'logo' | 'logoClaro'>): string => (p.estilo && p.estilo !== 'oscuro' && p.logoClaro ? p.logoClaro : p.logo)

/** Bytes de la imagen del logo de un paquete (para servirla como imagen normal). */
export function logoComoImagen(paquete: PaqueteDemo): { tipo: string; bytes: Buffer } | null {
  // Con estilo claro se usa la versión del logo para fondo claro, si el negocio la tiene.
  const m = /^data:(image\/(?:png|jpeg|webp));base64,(.+)$/.exec(logoDelPaquete(paquete))
  return m ? { tipo: m[1], bytes: Buffer.from(m[2], 'base64') } : null
}

/** Menú propio (paquete v2) del demo que está viendo esta visita, para validar precios en el servidor; null si no hay demo con menú propio. */
export async function menuDelDemoActual(): Promise<MenuData | null> {
  if (process.env.NEXT_PUBLIC_DEMO_MODE !== '1') return null
  const { cookies } = await import('next/headers')
  const clave = (await cookies()).get(COOKIE_DEMO)?.value
  if (!claveValida(clave)) return null
  const lectura = await leerPaquete(clave)
  return lectura.estado === 'ok' ? (lectura.paquete.menu ?? null) : null
}
