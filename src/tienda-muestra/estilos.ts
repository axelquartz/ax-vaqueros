/** Clases compartidas del tema "lujo silencioso" de la tienda de muestra: rectas, de línea fina, con mucho aire y letras espaciadas. */
export const ETIQUETA = 'text-xs font-semibold uppercase tracking-[0.16em] text-secondary'
export const TITULO = 'font-display font-bold uppercase leading-[0.95] tracking-[-0.02em] text-foreground'
/** Título de la ficha de una pieza: más contenido y refinado que los titulares de portada, para que no compita con la foto. */
export const TITULO_FICHA = 'font-display text-[2.1rem] font-semibold uppercase leading-[1.08] tracking-[0.04em] text-foreground sm:text-4xl xl:text-5xl'
const BASE_BTN = 'inline-flex items-center justify-center text-xs font-bold uppercase tracking-[0.18em] transition-[background-color,color,opacity,transform] duration-300 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40'
export const BTN_PRIMARIO = `${BASE_BTN} h-12 bg-foreground px-8 text-inverse hover:opacity-85`
export const BTN_LINEA = `${BASE_BTN} h-12 border border-foreground px-8 text-foreground hover:bg-foreground hover:text-inverse`
export const BTN_CHICO = `${BASE_BTN} h-11 sm:h-9 border border-foreground px-4 text-foreground hover:bg-foreground hover:text-inverse`
export const ENLACE = 'underline decoration-border-strong underline-offset-[6px] transition-colors duration-500 hover:decoration-foreground'
export const CAMPO = 'mt-1 w-full border-0 border-b border-border-strong bg-transparent px-0 py-2.5 text-base text-foreground placeholder:text-muted focus:border-foreground'
/** Entrada suave al aparecer; se desactiva con "reducir movimiento". Se define en el layout. */
export const ENTRADA = 'axj-rise'
/** Ancho de la tienda: aprovecha pantallas grandes sin perder los márgenes. */
export const CONTENEDOR = 'mx-auto w-full max-w-[1680px] px-5 sm:px-10 lg:px-14'
