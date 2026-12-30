import { Bodoni_Moda, Cormorant_Garamond, Jost, Manrope, Oswald, Roboto_Slab, Source_Serif_4 } from 'next/font/google'

/** Geométrica al estilo Futura (Jost), con negritas para títulos; solo se carga en las rutas de tienda. */
export const jost = Jost({ subsets: ['latin'], weight: ['400', '500', '600', '700', '800'], variable: '--font-jost' })

/** Serif clásica (Cormorant Garamond) para los títulos y el logo de Ax Joyas: el "lujo silencioso" de siempre, más de casa de joyería antigua. */
export const cormorant = Cormorant_Garamond({ subsets: ['latin'], weight: ['400', '500', '600'], style: ['normal', 'italic'], variable: '--font-cormorant' })

/** Didona de alto contraste (Bodoni Moda), solo para el logotipo de Ax Joyas. */
export const bodoni = Bodoni_Moda({ subsets: ['latin'], weight: ['500'], variable: '--font-bodoni' })

/** Las tiendas de los prospectos eligen la letra de sus títulos según el carácter de su marca: clásica (Cormorant), rústica (Roboto Slab), condensada (Oswald) o moderna (Jost). */
export const robotoSlab = Roboto_Slab({ subsets: ['latin'], weight: ['500', '600', '700'], variable: '--font-roboto-slab-t', preload: false })
export const oswald = Oswald({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-oswald', preload: false })

/** Páginas de servicios (despachos, consultorios…): serif firme para los títulos (Source Serif 4) y Manrope para el texto. */
export const sourceSerif = Source_Serif_4({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-source-serif', preload: false })
export const manrope = Manrope({ subsets: ['latin'], weight: ['300', '400', '500', '600', '700'], variable: '--font-manrope', preload: false })
