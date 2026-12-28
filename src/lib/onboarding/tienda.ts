/**
 * Tienda sola: a partir del alta lista (tenants/<subdominio>/ que escribe `npm run alta`)
 * arma el plan para crear la tienda del restaurante en <subdominio>.axrobles.com.
 *
 * Lógica pura: decide qué archivos se copian sobre este código, qué datos de Vaquero
 * se apagan, qué variables necesita el sitio y qué pasos de Netlify se correrían.
 * No llama a ninguna API ni crea nada: eso lo hace scripts/tienda.mjs, y solo con
 * --publicar y la confirmación AX_PUBLICAR=si.
 */

export const DOMINIO_BASE = 'axrobles.com'
/** Prefijo de los sitios de clientes en Netlify, para no chocar con ax-ops, ax-robles ni ax-demos. */
export const PREFIJO_SITIO = 'axt-'

export interface AltaGuardada {
  slug: string
  subdominio: string
  plan: string | null
  aceptaWhatsapp?: boolean
  pendientes?: string[]
}

export interface ArchivosAlta {
  alta: AltaGuardada | null
  business: Record<string, unknown> | null
  hours: Record<string, unknown> | null
  menu: { products?: unknown[] } | null
  brand: { logo?: { src: string } | null } | null
  /** Rutas (relativas a la carpeta del alta) de los archivos que hay bajo public/. */
  publicos: string[]
  /** src/data/orders.json de este código: de ahí salen las formas de entrega y los estados. */
  ordersBase?: { deliveryMethods: { id: string }[]; statuses: unknown[]; [k: string]: unknown } | null
  /** Ubicación del local, si el script la encontró por la dirección. */
  coords?: { lat: number; lng: number } | null
}

/** Centro de Guadalajara: ubicación provisional cuando no se pudo ubicar la dirección. */
export const CENTRO_PROVISIONAL = { lat: 20.6767, lng: -103.3475 }

export interface Variable {
  nombre: string
  /** Quién la pone: el script la calcula, o falta que la dé Axel o el restaurante. */
  origen: 'script' | 'axel' | 'restaurante'
  /** Sin ella la tienda no toma pedidos (pero sí se puede ver el menú). */
  paraPedidos: boolean
  secreta: boolean
  valor?: string
  nota: string
}

export interface PasoNetlify {
  descripcion: string
  /** Comando de la CLI de Netlify que correría scripts/tienda.mjs con --publicar. */
  comando: string[]
}

export interface PlanTienda {
  slug: string
  dominio: string
  nombreSitio: string
  negocio: string
  plan: string | null
  /** Archivo destino (relativo a la raíz del código) → contenido JSON a escribir. */
  datos: Record<string, unknown>
  /** Archivos de public/ del alta que se copian a public/ de la tienda. */
  copiarPublicos: string[]
  /** Archivos de Vaquero que no van en la tienda (fotos, logos e íconos). */
  quitar: string[]
  /** Archivos de texto generados para la tienda: ruta → contenido. */
  generados: Record<string, string>
  variables: Variable[]
  netlify: PasoNetlify[]
  errores: string[]
  avisos: string[]
  /** true: los archivos alcanzan para crear la tienda (aunque falten variables de pedidos). */
  listo: boolean
  /** true: además tiene lo necesario para tomar pedidos pagados. */
  tomaPedidos: boolean
}

const SLUG = /^[a-z0-9](?:[a-z0-9-]{1,28}[a-z0-9])$/

/** Contenido neutro para los archivos que hoy traen datos o imágenes de Vaquero. */
export const DATOS_NEUTROS: Record<string, unknown> = {
  'src/data/announcements.json': { active: false, type: 'promo', message: '', dismissible: true },
  'src/data/topBanner.json': { active: false, image: null, alt: '', href: null },
  'src/data/upsell.json': { title: '¿Te falta algo?', subtitle: 'Agrégalo antes de pagar', maxItems: 4, productIds: [] },
}

export function planTienda(a: ArchivosAlta, entorno: Record<string, string | undefined> = {}): PlanTienda {
  const errores: string[] = []
  const avisos: string[] = []

  const slug = a.alta?.slug ?? ''
  if (!a.alta) errores.push('Falta alta.json: corre primero `npm run alta` y revisa que el alta quedó lista.')
  else if (!SLUG.test(slug)) errores.push(`El subdominio "${slug}" no es válido.`)
  for (const [nombre, v] of [['business.json', a.business], ['hours.json', a.hours], ['menu.json', a.menu], ['brand.json', a.brand]] as const) {
    if (!v) errores.push(`Falta ${nombre} en la carpeta del alta.`)
  }
  const negocio = typeof a.business?.name === 'string' ? (a.business.name as string) : ''
  if (a.business && !negocio) errores.push('business.json no tiene nombre.')
  if (a.menu && !(a.menu.products?.length)) errores.push('El menú no tiene productos.')

  const logo = a.brand?.logo?.src ?? null
  if (logo && !a.publicos.includes(`public${logo}`)) {
    avisos.push(`El logo (${logo}) no se descargó; la tienda usará el logo genérico hasta que lo subas.`)
  }
  if (!logo) avisos.push('El restaurante no subió logo; la tienda usará el logo genérico.')
  if (a.alta?.plan === 'hechoparati') avisos.push('Plan Hecho para ti: incluye diseño hecho por Axel; esta tienda es solo la base.')

  const dominio = slug ? `${slug}.${DOMINIO_BASE}` : ''
  const nombreSitio = slug ? `${PREFIJO_SITIO}${slug}` : ''

  const datos: Record<string, unknown> = { ...DATOS_NEUTROS }
  if (a.business) {
    const coordsDadas = (a.business.coords as { lat?: number } | undefined)?.lat !== undefined ? a.business.coords : null
    const coords = coordsDadas ?? a.coords ?? null
    if (!coords) avisos.push('No pude ubicar la dirección en el mapa: la tienda queda en el centro de Guadalajara hasta que la ubiques. El costo de envío se calcula desde ese punto.')
    datos['src/data/business.json'] = { founded: '', googleReviewUrl: '', ...a.business, coords: coords ?? CENTRO_PROVISIONAL }
  }
  if (a.ordersBase) {
    const sinEntrega = a.alta?.plan === 'recoger'
    datos['src/data/orders.json'] = {
      ...a.ordersBase,
      deliveryMethods: a.ordersBase.deliveryMethods.filter(m => !(sinEntrega && m.id === 'delivery')),
      orders: [],
    }
  } else errores.push('Falta src/data/orders.json del código base.')
  if (a.hours) datos['src/data/hours.json'] = a.hours
  if (a.menu) datos['src/data/menu.json'] = a.menu
  if (a.brand) datos['src/data/brand.json'] = { ...a.brand, logoTexto: !logo, iconoSvg: true }
  const color = typeof (a.brand as { color?: unknown } | null)?.color === 'string' ? (a.brand as { color: string }).color : '#C49B6C'
  const generados: Record<string, string> = negocio ? { 'src/app/icon.svg': iconoSvg(negocio, color) } : {}
  // Fotos, logos e íconos de Vaquero: fuera de la tienda (el logo del restaurante se copia después)
  const quitar = ['public/images/', 'src/app/icon.png', 'src/app/apple-icon.png']

  const v = (nombre: string, origen: Variable['origen'], paraPedidos: boolean, secreta: boolean, nota: string, valor?: string): Variable =>
    ({ nombre, origen, paraPedidos, secreta, nota, ...(valor !== undefined ? { valor } : {}) })
  const variables: Variable[] = [
    v('VAPID_SUBJECT', 'script', false, false, 'Remitente de los avisos push.', dominio ? `https://${dominio}` : undefined),
    v('NEXT_PUBLIC_SUPABASE_URL', 'axel', true, false, 'Base de datos de pedidos de esta tienda.'),
    v('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'axel', true, false, 'Llave pública de esa base.'),
    v('SUPABASE_SECRET_KEY', 'axel', true, true, 'Llave secreta de esa base.'),
    v('MERCADOPAGO_ACCESS_TOKEN', 'restaurante', true, true, 'Token de Mercado Pago del restaurante: los cobros llegan a su cuenta.'),
    v('NEXT_PUBLIC_MERCADOPAGO_PUBLIC_KEY', 'restaurante', true, false, 'Llave pública de Mercado Pago del restaurante.'),
    v('MERCADOPAGO_WEBHOOK_SECRET', 'restaurante', true, true, 'Firma de los avisos de pago de Mercado Pago.'),
    v('NEXT_PUBLIC_VAPID_PUBLIC_KEY', 'script', false, false, 'Avisos push: el script genera una pareja por tienda.'),
    v('VAPID_PRIVATE_KEY', 'script', false, true, 'Avisos push: pareja privada de la llave anterior.'),
    v('NEXT_PUBLIC_FUNCIONES_NUEVAS', 'script', false, false, 'Enciende repetir pedido, ticket imprimible, resumen semanal y la guía de Google e Instagram.', '1'),
    v('CRON_SECRET', 'script', false, true, 'Secreto del resumen semanal: el script genera uno por tienda.'),
    v('NEXT_PUBLIC_MAPBOX_TOKEN', 'axel', false, false, 'Mapa del repartidor y de entrega; puede ser el mismo de Vaquero.'),
  ]
  for (const x of variables) {
    const dado = entorno[`TIENDA_${x.nombre}`]
    if (x.valor === undefined && dado) x.valor = dado
  }
  const faltanPedidos = variables.filter(x => x.paraPedidos && !x.valor && x.origen !== 'script')
  if (faltanPedidos.length) {
    avisos.push(`Sin ${faltanPedidos.map(x => x.nombre).join(', ')} la tienda muestra el menú pero no toma pedidos.`)
  }

  // Los pasos después de crear el sitio corren con NETLIFY_SITE_ID = el id del sitio nuevo.
  const netlify: PasoNetlify[] = nombreSitio ? [
    { descripcion: `Crear el sitio ${nombreSitio} en Netlify`, comando: ['netlify', 'sites:create', '--name', nombreSitio, '--disable-linking'] },
    ...variables.filter(x => x.valor).map(x => ({
      descripcion: `Poner ${x.nombre}${x.secreta ? ' (secreta)' : ''}`,
      comando: ['netlify', 'env:set', x.nombre, x.secreta ? '<oculta>' : (x.valor as string), ...(x.secreta ? ['--secret', '--context', 'production'] : [])],
    })),
    { descripcion: 'Compilar y publicar en producción', comando: ['netlify', 'deploy', '--build', '--prod'] },
    { descripcion: `Conectar ${dominio} (requiere el registro *.${DOMINIO_BASE} apuntando a Netlify)`, comando: ['netlify', 'api', 'updateSite', '--data', JSON.stringify({ site_id: `${nombreSitio}.netlify.app`, body: { custom_domain: dominio } })] },
  ] : []

  const listo = errores.length === 0
  return {
    slug, dominio, nombreSitio, negocio, plan: a.alta?.plan ?? null, datos,
    copiarPublicos: a.publicos.filter(p => p.startsWith('public/')), quitar, generados,
    variables, netlify, errores, avisos, listo, tomaPedidos: listo && faltanPedidos.length === 0,
  }
}

function escaparXml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

/** Ícono cuadrado con la inicial del restaurante sobre su color. */
export function iconoSvg(nombre: string, color: string): string {
  const inicial = escaparXml(nombre.trim().charAt(0).toUpperCase() || '·')
  const fondo = /^#[0-9a-f]{6}$/i.test(color) ? color : '#C49B6C'
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="96" fill="#14100D"/><circle cx="256" cy="256" r="196" fill="${fondo}"/><text x="256" y="256" dy=".35em" text-anchor="middle" font-family="system-ui, sans-serif" font-size="240" font-weight="800" fill="#14100D">${inicial}</text></svg>\n`
}

export function reportePlan(p: PlanTienda): string {
  const l: string[] = []
  l.push(`# Tienda de ${p.negocio || '(sin nombre)'}`, '')
  if (!p.listo) l.push(`No se puede crear: ${p.errores.length} error(es).`)
  else l.push(`Lista para crear en https://${p.dominio} (sitio ${p.nombreSitio}). ${p.tomaPedidos ? 'Toma pedidos desde el primer día.' : 'Mostrará el menú; para tomar pedidos faltan variables.'}`)
  if (p.errores.length) { l.push('', '## Errores'); p.errores.forEach(e => l.push(`- ${e}`)) }
  if (p.avisos.length) { l.push('', '## Avisos'); p.avisos.forEach(e => l.push(`- ${e}`)) }
  if (p.listo) {
    l.push('', '## Archivos que se reemplazan')
    Object.keys(p.datos).forEach(k => l.push(`- ${k}`))
    p.copiarPublicos.forEach(k => l.push(`- ${k}`))
    Object.keys(p.generados).forEach(k => l.push(`- ${k} (generado)`))
    l.push('', '## Se quitan de la tienda')
    p.quitar.forEach(k => l.push(`- ${k}`))
    l.push('', '## Variables')
    p.variables.forEach(x => l.push(`- ${x.valor ? 'lista' : x.origen === 'script' ? 'se genera al publicar' : `falta (la da ${x.origen === 'axel' ? 'Axel' : 'el restaurante'})`}: ${x.nombre}. ${x.nota}`))
    l.push('', '## Pasos en Netlify (solo con --publicar)')
    p.netlify.forEach((s, i) => l.push(`${i + 1}. ${s.descripcion}: \`${s.comando.join(' ')}\``))
  }
  return l.join('\n') + '\n'
}
