/** Id de colección: los de Ax Joyas (aretes, collares…) o los de la tienda de un prospecto. */
export type ColeccionId = string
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
  /** Tienda de un prospecto: direcciones de sus fotos propias (vacío = sin foto: recuadro de color con el nombre). En Ax Joyas no existe y se usan las del banco por id. */
  urls?: Partial<Record<VistaFoto, string>>
  /** Tienda de un prospecto: qué fotos tiene (por defecto, las 3). */
  vistas?: VistaFoto[]
  /** Tienda de un prospecto: el nombre y el precio son de ejemplo (ficticios). */
  ejemplo?: boolean
  /** Descripción larga para la ficha: uno o más párrafos (la corta, `descripcion`, va en las listas). */
  detalle?: string[]
  /** Cómo cuidar la pieza (ficha). */
  cuidado?: string
}
export interface Coleccion { id: ColeccionId; nombre: string; descripcion: string }
export interface Catalogo { colecciones: Coleccion[]; piezas: Pieza[] }

/** Una línea del carrito: pieza + variante, cantidad y si va con empaque de regalo. */
export interface Linea { piezaId: string; varianteId: string; cantidad: number; regalo: boolean }
