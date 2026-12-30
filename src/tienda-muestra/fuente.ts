import { Bodoni_Moda, Cormorant_Garamond, Jost } from 'next/font/google'

/** Geométrica al estilo Futura (Jost), con negritas para títulos; solo se carga en las rutas de tienda. */
export const jost = Jost({ subsets: ['latin'], weight: ['400', '500', '600', '700', '800'], variable: '--font-jost' })

/** Serif clásica (Cormorant Garamond) para los títulos y el logo de Ax Joyas: el "lujo silencioso" de siempre, más de casa de joyería antigua. */
export const cormorant = Cormorant_Garamond({ subsets: ['latin'], weight: ['400', '500', '600'], style: ['normal', 'italic'], variable: '--font-cormorant' })

/** Didona de alto contraste (Bodoni Moda), solo para el logotipo de Ax Joyas. */
export const bodoni = Bodoni_Moda({ subsets: ['latin'], weight: ['500'], variable: '--font-bodoni' })
