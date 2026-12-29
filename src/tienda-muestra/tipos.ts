export type ColeccionId = 'aretes' | 'collares' | 'pulseras' | 'bolsas'
export type TipoVariante = 'color' | 'material' | 'largo'
export type VistaFoto = 'producto' | 'detalle' | 'puesta'

/** Precio con todo incluido (IVA incluido), propio de cada variante. */
export interface Variante { id: string; etiqueta: string; precio: number; existencias: number }
export interface Pieza {
  id: string
  coleccion: ColeccionId
  nombre: string
  descripcion: string
  materiales: string[]
  medidas: string
  pesoG: number
  tipoVariante: TipoVariante
  variantes: Variante[]
  /** Texto alternativo de cada una de las 3 fotos (la imagen es /images/tienda-muestra/<id>-<vista>.webp). */
  fotos: Record<VistaFoto, string>
}
export interface Coleccion { id: ColeccionId; nombre: string; descripcion: string }
export interface Catalogo { colecciones: Coleccion[]; piezas: Pieza[] }

/** Una línea del carrito: pieza + variante, cantidad y si va con empaque de regalo. */
export interface Linea { piezaId: string; varianteId: string; cantidad: number; regalo: boolean }
