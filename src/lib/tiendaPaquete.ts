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
      logoUrl: p.logoClaro ?? p.logo,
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
 * Tema claro de la tienda a partir del color del negocio: fondo y líneas son tintes muy suaves de su color, y el texto, un tono oscuro del mismo color
 * (con contraste garantizado de lectura). Así cada tienda se siente de su marca sin arriesgar que no se lea.
 */
export function temaDeTienda(color: string, perfil?: PaqueteTienda['perfil']): { fondo: string; vars: Record<string, string>; clase: string } {
  const fondo = mezclar(color, 0.94), superficie = mezclar(color, 0.97)
  let tinta = mezclar(color, -0.78)
  if (contraste(tinta, fondo) < 9) tinta = '#1F1B17'
  let suave = mezclar(color, -0.45)
  for (let i = 0; i < 6 && contraste(suave, fondo) < 4.5; i++) suave = mezclar(suave, -0.15)
  if (contraste(suave, fondo) < 4.5) suave = '#5F564D'
  const linea = mezclar(color, 0.8)
  return {
    fondo,
    vars: {
      '--bg-base': fondo, '--bg-surface': superficie, '--bg-elevated': mezclar(color, 0.9), '--bg-overlay': mezclar(color, 0.85),
      '--border-subtle': mezclar(color, 0.88), '--border': linea, '--border-strong': mezclar(color, 0.55),
      '--text': tinta, '--text-secondary': suave, '--text-muted': mezclar(suave, 0.2), '--text-inverse': fondo,
      '--marca': color, '--marca-2': perfil?.color2 ?? color, '--brand': tinta, '--brand-light': suave, '--brand-muted': mezclar(color, 0.4), '--brand-ink': tinta,
      '--success': '#3F7D58', '--error': '#B4442F', '--warning': '#8E6410',
      '--f-display': 'var(--font-jost)', '--f-sans': 'var(--font-jost)',
    },
    // La letra de los títulos sigue el carácter de la marca (clásica, rústica, condensada o moderna); la moderna es la de siempre.
    clase: perfil?.tipografia && perfil.tipografia !== 'moderna' ? `axj-tipo-${perfil.tipografia}` : '',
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
