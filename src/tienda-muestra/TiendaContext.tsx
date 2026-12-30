'use client'

import { createContext, useContext, type ReactNode } from 'react'
import brand from '@/tienda-muestra/data/brand.json'
import data from '@/tienda-muestra/data/catalogo.json'
import type { Catalogo } from '@/tienda-muestra/tipos'

/**
 * Qué tienda se está mostrando: su catálogo, su marca y la ruta base de sus páginas. Por defecto es Ax Joyas (la tienda de muestra, en /tienda-muestra);
 * la tienda de demo de un prospecto (/t/<clave>) la sustituye con su propio proveedor. Todo es serializable: se arma en el servidor y viaja como props.
 */
export interface Marca {
  nombre: string
  lema: string
  descripcion: string
  /** Aviso fijo de arriba: siempre deja claro que es una muestra. */
  barra: string
  /** Etiqueta de las fotos que no son del negocio ("Foto de muestra"); null = no se pone (fotos propias del negocio). */
  etiquetaFoto: string | null
  /** Botón "Quiero una tienda así"; null = no hay. */
  cta: { texto: string; url: string } | null
  /** Logo en imagen (tienda de un prospecto); sin él se usa el logo de Ax Joyas. */
  logoUrl?: string
  /** El logo ya es el nombre en texto: no se repite el nombre junto a él. */
  logoSoloImagen?: boolean
  /** Giro de la foto de muestra para los productos sin foto real (ver lib/placeholders). Sin él, esos productos llevan el recuadro "Aquí va la foto real de tu producto". */
  placeholder?: string
  /** Texto de abajo del pie. */
  pieNota: string
  /** Prefijo del número de pedido de ejemplo. */
  pedidoPrefijo: string
  /** Cómo se llama lo que se vende: "pieza" (joyería) o "producto". */
  unidad: 'pieza' | 'producto'
  /** Beneficios de comprar aquí (envíos, regalo…); sin ellos no se muestra la sección. */
  beneficios?: { icono: string; titulo: string; texto: string }[]
  /** Muestra el ícono y la pantalla de "Mi cuenta" (de muestra, sin cuentas reales). Solo Ax Joyas; las tiendas de prospectos no lo llevan. */
  cuenta?: boolean
  /** Suscripción al boletín del pie (de mentira: no guarda nada). */
  newsletter?: { titulo: string; texto: string; boton: string; nota: string }
}

/** Las palabras de la unidad con su género: pieza/producto, una/un, las/los. */
export const palabrasDe = (u: Marca['unidad']) => (u === 'pieza'
  ? { uno: 'pieza', otros: 'piezas', Otros: 'Piezas', un: 'una', los: 'las' }
  : { uno: 'producto', otros: 'productos', Otros: 'Productos', un: 'un', los: 'los' })
export interface DatosTienda {
  id: string
  /** Ruta base de las páginas de esta tienda, sin barra final: "/tienda-muestra" o "/t/<clave>". */
  base: string
  catalogo: Catalogo
  marca: Marca
  /** true = tienda de un prospecto (sin cupón, sin popup y con avisos de "producto de ejemplo"). */
  prospecto: boolean
}

export const TIENDA_MUESTRA: DatosTienda = {
  id: 'muestra',
  base: '/tienda-muestra',
  catalogo: data as Catalogo,
  marca: {
    nombre: brand.nombre, lema: brand.lema, descripcion: brand.descripcion, barra: brand.barra, etiquetaFoto: brand.etiquetaFoto, cta: brand.cta,
    pieNota: 'Precios con todo incluido (IVA incluido). Envío, empaque de regalo y cupón de ejemplo. Fotos de muestra.',
    pedidoPrefijo: 'AXJ-MUESTRA',
    unidad: 'pieza',
    beneficios: brand.beneficios,
    newsletter: brand.newsletter,
    cuenta: true,
  },
  prospecto: false,
}

const Ctx = createContext<DatosTienda>(TIENDA_MUESTRA)
export const TiendaProvider = ({ datos, children }: { datos: DatosTienda; children: ReactNode }) => <Ctx.Provider value={datos}>{children}</Ctx.Provider>
export const useTienda = (): DatosTienda => useContext(Ctx)
