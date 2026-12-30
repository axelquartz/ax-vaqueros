import { Jost } from 'next/font/google'

/** Geométrica al estilo Futura (Jost), con negritas para títulos; solo se carga en las rutas de tienda. */
export const jost = Jost({ subsets: ['latin'], weight: ['400', '500', '600', '700', '800'], variable: '--font-jost' })
