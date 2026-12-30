import { contraste, mezclar } from '@/lib/brand'
import { leerDemo, type NivelTienda, type PaqueteTienda } from '@/lib/demoPaquete'
import type { DatosTienda } from '@/tienda-muestra/TiendaContext'
import type { Catalogo } from '@/tienda-muestra/tipos'

/** Lema de la tienda según el tipo de producto (lo único "del giro" que se muestra bajo el nombre). */
const LEMA: Record<string, string> = {
  joyeria: 'Joyería y accesorios', ropa: 'Ropa y calzado', belleza: 'Belleza y salud', hogar: 'Hogar y decoración',
  artesanias: 'Artesanías y regalos', mascotas: 'Productos para mascotas', otros: 'Tienda en línea',
}
export const lemaDeTipo = (tipo: string) => LEMA[tipo] ?? LEMA.otros

const NOTA_NIVEL: Record<NivelTienda, string> = {
  A: 'Todos los productos y precios son de ejemplo (ficticios).',
  B: 'Los productos se tomaron de información pública del negocio; los marcados «Ejemplo» son ficticios y completan la muestra. Los precios deben confirmarse con el negocio.',
  C: 'Los productos los mandó el propio negocio; los marcados «Ejemplo» son ficticios y completan la muestra.',
}

/** Existencias y peso de ejemplo: una tienda de demo no maneja inventario real (el carrito y el envío funcionan igual que en la muestra, de mentiras). */
const EXISTENCIAS_EJEMPLO = 8
const PESO_EJEMPLO_G = 150

/** Convierte el paquete (ya validado) en los datos que la tienda de muestra sabe mostrar. */
export function datosDeTienda(clave: string, p: PaqueteTienda): DatosTienda {
  const catalogo: Catalogo = {
    colecciones: p.colecciones.map(c => ({ id: c.id, nombre: c.nombre, descripcion: '' })),
    piezas: p.productos.map(x => ({
      id: x.id, coleccion: x.coleccion, nombre: x.nombre, descripcion: x.descripcion, materiales: [], medidas: '', pesoG: PESO_EJEMPLO_G, tipoVariante: 'color' as const,
      variantes: [{ id: 'unico', etiqueta: 'Único', precio: x.precio, existencias: EXISTENCIAS_EJEMPLO }],
      fotos: { producto: x.nombre, detalle: x.nombre, puesta: x.nombre },
      urls: x.foto ? { producto: x.foto } : {},
      vistas: ['producto' as const],
      ejemplo: x.ejemplo,
    })),
  }
  return {
    id: clave,
    base: `/t/${clave}`,
    catalogo,
    prospecto: true,
    marca: {
      nombre: p.nombre,
      lema: lemaDeTipo(p.tipoProducto),
      descripcion: p.historia || p.ficha.vende || `${p.nombre}: tienda en línea de muestra.`,
      barra: `Tienda de muestra hecha por Ax Robles para ${p.nombre}. No vende productos reales.`,
      etiquetaFoto: null,
      cta: p.cta ?? null,
      // En fondo negro va la versión del logo para fondo oscuro (AxOps la deja en `logo`); en beige y blanco, la de tinta oscura.
      logoUrl: p.fondo === 'negro' ? p.logo : (p.logoClaro ?? p.logo),
      ...(p.logoTexto ? { logoSoloImagen: true } : {}),
      ...(p.placeholder ? { placeholder: p.placeholder } : {}),
      pieNota: `${NOTA_NIVEL[p.nivel]} Precios con todo incluido (IVA incluido). Envío y pago de ejemplo: no se cobra nada.`,
      pedidoPrefijo: 'MUESTRA',
      unidad: 'producto',
      newsletter: { titulo: 'Recibe las novedades', texto: 'Productos nuevos y avisos de la tienda, sin correo de más.', boton: 'Suscribirme', nota: 'Es una muestra: no se guarda tu correo ni se envía nada.' },
    },
  }
}

/**
 * Tema de la tienda: tres fondos, beige (el predeterminado), blanco y negro (modo oscuro). El color del negocio se queda en el texto y en los acentos
 * (con contraste garantizado de lectura), así cada tienda se siente de su marca sin arriesgar que no se lea.
 */
const FONDOS: Record<'beige' | 'blanco' | 'negro', { base: string; superficie: string; elevado: string; sobre: string; sutil: string; linea: string; fuerte: string }> = {
  beige: { base: '#F5EFE4', superficie: '#FAF6EE', elevado: '#EEE6D6', sobre: '#E6DCC9', sutil: '#EBE3D3', linea: '#DDD2BE', fuerte: '#BFB299' },
  blanco: { base: '#FFFFFF', superficie: '#FAFAF9', elevado: '#F3F2F0', sobre: '#EBEAE7', sutil: '#F1F0EE', linea: '#E3E1DD', fuerte: '#C4C1BA' },
  negro: { base: '#121110', superficie: '#191715', elevado: '#211E1B', sobre: '#2A2622', sutil: '#252220', linea: '#34302B', fuerte: '#554F47' },
}
export function temaDeTienda(color: string, perfil?: PaqueteTienda['perfil'], tipoFondo: 'beige' | 'blanco' | 'negro' = 'beige'): { fondo: string; vars: Record<string, string>; clase: string; oscuro: boolean } {
  const f = FONDOS[tipoFondo], oscuro = tipoFondo === 'negro'
  const fondo = f.base
  // Texto: en claro, un tono oscuro del color del negocio; en oscuro, un tono claro del mismo color. Siempre con contraste de lectura.
  let tinta = oscuro ? mezclar(color, 0.9) : mezclar(color, -0.78)
  if (contraste(tinta, fondo) < 9) tinta = oscuro ? '#F2EDE4' : '#1F1B17'
  let suave = oscuro ? mezclar(color, 0.62) : mezclar(color, -0.45)
  for (let i = 0; i < 6 && contraste(suave, fondo) < 4.5; i++) suave = oscuro ? mezclar(suave, 0.15) : mezclar(suave, -0.15)
  if (contraste(suave, fondo) < 4.5) suave = oscuro ? '#B9B0A4' : '#5F564D'
  // En oscuro el color del negocio, si es muy oscuro, se aclara para que sirva de acento.
  const marca = oscuro && contraste(color, fondo) < 3 ? mezclar(color, 0.55) : color
  const marca2 = perfil?.color2 && (!oscuro || contraste(perfil.color2, fondo) >= 3) ? perfil.color2 : marca
  return {
    fondo,
    oscuro,
    vars: {
      '--bg-base': fondo, '--bg-surface': f.superficie, '--bg-elevated': f.elevado, '--bg-overlay': f.sobre,
      '--border-subtle': f.sutil, '--border': f.linea, '--border-strong': f.fuerte,
      '--text': tinta, '--text-secondary': suave, '--text-muted': mezclar(suave, oscuro ? -0.2 : 0.2), '--text-inverse': fondo,
      '--marca': marca, '--marca-2': marca2, '--brand': tinta, '--brand-light': suave, '--brand-muted': mezclar(marca, oscuro ? -0.4 : 0.4), '--brand-ink': tinta,
      '--success': oscuro ? '#5FB383' : '#3F7D58', '--error': oscuro ? '#E0735E' : '#B4442F', '--warning': oscuro ? '#D9A441' : '#8E6410',
      '--f-display': 'var(--font-jost)', '--f-sans': 'var(--font-jost)',
      // Las bandas "oscuras" (aviso de arriba, pie, barra del carrito) intercambian texto y fondo; en modo oscuro se quedan oscuras, un tono más arriba que la página.
      '--claro': tinta, '--oscuro': fondo,
    },
    // La letra de los títulos sigue el carácter de la marca (clásica, rústica, condensada o moderna); la moderna es la de siempre.
    clase: [perfil?.tipografia && perfil.tipografia !== 'moderna' ? `axj-tipo-${perfil.tipografia}` : '', oscuro ? 'axj-fondo-negro' : ''].filter(Boolean).join(' '),
  }
}

export type CargaTienda = { estado: 'ok'; paquete: PaqueteTienda; datos: DatosTienda } | { estado: 'no_existe' } | { estado: 'error' }
/** Lee la tienda de una clave (con la copia en memoria del lector: las páginas de una visita no vuelven a la base). */
export async function cargarTienda(clave: string): Promise<CargaTienda> {
  const l = await leerDemo(clave)
  if (l.estado !== 'ok') return l
  if (l.dato.tipo !== 'tienda') return { estado: 'no_existe' }
  return { estado: 'ok', paquete: l.dato.paquete, datos: datosDeTienda(clave, l.dato.paquete) }
}
