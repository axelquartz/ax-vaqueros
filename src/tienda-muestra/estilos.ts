/** Clases compartidas del tema "lujo silencioso" de la tienda de muestra: rectas, de línea fina, con mucho aire y letras espaciadas. */
export const ETIQUETA = 'text-[11px] font-medium uppercase tracking-[0.22em] text-muted'
export const TITULO = 'font-display font-light leading-[1.05] tracking-[-0.01em] text-foreground'
const BASE_BTN = 'inline-flex items-center justify-center text-[11px] font-medium uppercase tracking-[0.2em] transition-[background-color,color,opacity] duration-500 disabled:cursor-not-allowed disabled:opacity-40'
export const BTN_PRIMARIO = `${BASE_BTN} h-12 bg-foreground px-8 text-inverse hover:opacity-85`
export const BTN_LINEA = `${BASE_BTN} h-12 border border-foreground px-8 text-foreground hover:bg-foreground hover:text-inverse`
export const BTN_CHICO = `${BASE_BTN} h-9 border border-foreground px-4 text-foreground hover:bg-foreground hover:text-inverse`
export const ENLACE = 'underline decoration-border-strong underline-offset-[6px] transition-colors duration-500 hover:decoration-foreground'
export const CAMPO = 'mt-1 w-full border-0 border-b border-border-strong bg-transparent px-0 py-2.5 text-base text-foreground placeholder:text-muted focus:border-foreground focus:outline-none'
/** Entrada suave al aparecer; se desactiva con "reducir movimiento". Se define en el layout. */
export const ENTRADA = 'axj-rise'
