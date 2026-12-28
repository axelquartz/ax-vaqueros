import { IS_DEMO } from '@/lib/demo'

/**
 * Funciones nuevas para las tiendas de los clientes (repetir pedido, ticket imprimible, resumen semanal, guía de visibilidad).
 * Van detrás de una bandera: se encienden en el demo y en las tiendas nuevas (el alta pone NEXT_PUBLIC_FUNCIONES_NUEVAS=1) y quedan APAGADAS en cualquier
 * sitio que no la defina, como la tienda real de Vaquero's, que así no cambia nada.
 */
export const FUNCIONES_NUEVAS: boolean = IS_DEMO || process.env.NEXT_PUBLIC_FUNCIONES_NUEVAS === '1'
