/**
 * Portadas y franjas de ambiente genéricas (de muestra) para los demos de menú sin foto propia: public/images/heros/menus/.
 * El giro se deduce del texto del propio negocio (nombre, qué vende, categorías y platillos de su carta); si no se reconoce, se usa el interior general.
 * Solo para demos de prospecto: la tienda real nunca muestra fotos de muestra.
 */
export const GIROS_MENU = ['cortes', 'tacos', 'pizza', 'hamburguesas', 'sushi', 'alitas', 'cafe', 'postres', 'mariscos', 'ramen', 'pollo', 'desayunos', 'cantina', 'helados'] as const
/** Los giros con foto de portada ya generada; si algún giro nuevo aún no la tiene, usa el interior general hasta que exista su foto (ver prompts-fotos-menu.md). */
export const GIROS_CON_FOTO: readonly GiroMenu[] = ['cortes', 'tacos', 'pizza', 'hamburguesas', 'sushi', 'alitas', 'cafe', 'postres', 'mariscos', 'ramen', 'pollo', 'desayunos', 'cantina', 'helados']
export type GiroMenu = (typeof GIROS_MENU)[number]

const PALABRAS: Record<GiroMenu, RegExp> = {
  cortes: /\b(cortes?|carnicer[ií]a|asador|steak|ribeye|arrachera|t-?bone|picanha|parrilla|costill(?:a|ar)|filete|angus|wagyu)\b/gi,
  tacos: /\b(tacos?|taquer[ií]a|carnitas|birria|pastor|barbacoa|quesadillas?|tortas? ahogadas?|gorditas?|tlayudas?|cochinita)\b/gi,
  pizza: /\b(pizzas?|pizzer[ií]a|pepperoni|calzone|focaccia|pasta|italian[oa])\b/gi,
  hamburguesas: /\b(hamburguesas?|burgers?|hot ?dogs?|sandwich(?:es)?|papas)\b/gi,
  sushi: /\b(sushi|rolls?|rollos?|sashimi|nigiri|japon[eé]s[a]?|poke|teriyaki|culichi)\b/gi,
  alitas: /\b(alitas?|wings?|boneless|banderillas?)\b/gi,
  cafe: /\b(caf[eé]s?|cafeter[ií]a|espresso|capuchino|latte|panader[ií]a|croissants?|t[eé] (?:helado|chai|verde|negro)|matcha|chai)\b/gi,
  postres: /\b(postres?|reposter[ií]a|pasteler[ií]a|pasteles?|cheesecake|brownies?|galletas?|donas?|dulcer[ií]a|crepas?|alfajores?|chocolater[ií]a|bombones)\b/gi,
  mariscos: /\b(mariscos?|marisquer[ií]a|ceviches?|aguachiles?|camarones?|pescado|pulpo|ostiones?|callos?|langosta|tostadas de mariscos)\b/gi,
  ramen: /\b(ramen|dumplings?|gyozas?|udon|pho|fideos|bao|asi[aá]tic[oa]|tailand[eé]s[a]?|coreano|wok)\b/gi,
  pollo: /\b(pollos?|rosticer[ií]a|rostizados?|pollo asado|pollo frito|pechuga|costillas? bbq)\b/gi,
  desayunos: /\b(desayunos?|chilaquiles|huevos|hotcakes|molletes|brunch|omelettes?|enchiladas)\b/gi,
  cantina: /\b(cantina|bar|cervecer[ií]a|cervezas?|cocteler[ií]a|micheladas?|botanas?|pub|taproom|mezcal|tequila|cocteles?)\b/gi,
  helados: /\b(helader[ií]a|helados?|nieves?|paletas?|gelato|frapp[eé]s?|malteadas?|raspados?)\b/gi,
}

/** Sin acentos: el límite de palabra (\b) no reconoce las letras acentuadas al final ("café"). */
const sinAcentos = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
const cuenta = (texto: string, g: GiroMenu) => (sinAcentos(texto).match(PALABRAS[g]) ?? []).length

/** Dónde aparece por primera vez una palabra de ese giro en el texto (Infinity si no aparece). */
const posicion = (texto: string, g: GiroMenu) => { const t = sinAcentos(texto); PALABRAS[g].lastIndex = 0; const m = PALABRAS[g].exec(t); PALABRAS[g].lastIndex = 0; return m ? m.index : Infinity }

/** Giros que casi cualquier carta trae como complemento (postres, café, bebidas): solo cuentan si el negocio lo dice en su nombre o en lo que vende, no por tener una categoría así. */
const DE_ACOMPANAMIENTO: readonly GiroMenu[] = ['postres', 'cafe', 'cantina', 'helados']

/** Giro del menú a partir de su texto: el nombre y lo que dice vender pesan más (y su primera frase, el doble); categorías y platillos suman como máximo 4. null si nada coincide. */
export function giroDeMenu(p: { nombre?: string; vende?: string; categorias?: string[]; platillos?: string[] }): GiroMenu | null {
  const fuerte = `${p.nombre ?? ''} ${p.vende ?? ''}`
  // Lo primero que un negocio dice que vende es lo principal: la primera frase de su "vende" suma otro tanto.
  const primera = `${p.nombre ?? ''} ${(p.vende ?? '').split(/[,:;.(]/)[0]}`
  const suave = `${(p.categorias ?? []).join(' ')} ${(p.platillos ?? []).join(' ')}`
  let mejor: GiroMenu | null = null, max = 0, mejorPos = Infinity
  for (const g of GIROS_MENU) {
    // Lo que dice el negocio pesa el triple; las categorías y platillos suman hasta 4 (una lista larga de bebidas no debe tapar lo que vende).
    const ayuda = DE_ACOMPANAMIENTO.includes(g) && !cuenta(fuerte, g) ? 0 : Math.min(4, cuenta(suave, g))
    const puntos = cuenta(fuerte, g) * 3 + cuenta(primera, g) * 3 + ayuda
    // Con los mismos puntos gana el que el negocio menciona primero.
    const pos = puntos ? posicion(fuerte, g) : Infinity
    if (puntos > max || (puntos === max && puntos > 0 && pos < mejorPos)) { max = puntos; mejor = g; mejorPos = pos }
  }
  return mejor
}

const RUTA = '/images/heros/menus'
/** Portadas de muestra a probar, en orden: la del giro (si ya existe su foto) y, de último, el interior general. */
export const portadasDeMenu = (g: GiroMenu | null): string[] => [...(g && GIROS_CON_FOTO.includes(g) ? [`${RUTA}/portada-${g}.webp`] : []), `${RUTA}/ambiente-general.webp`]
/** La portada principal (la del giro, o el interior general). */
export const portadaDeMenu = (g: GiroMenu | null): string => portadasDeMenu(g)[0]

/** Franja de ambiente del pie según el giro: comida de barra o casual, cocina abierta, café y postres en terraza; en los cortes y sin giro, el interior. */
const AMBIENTE: Record<GiroMenu, 'general' | 'barra' | 'cocina' | 'terraza'> = { cortes: 'general', tacos: 'cocina', pizza: 'cocina', hamburguesas: 'barra', sushi: 'barra', alitas: 'barra', cafe: 'terraza', postres: 'terraza', mariscos: 'terraza', ramen: 'barra', pollo: 'cocina', desayunos: 'terraza', cantina: 'barra', helados: 'terraza' }
export const ambienteDeMenu = (g: GiroMenu | null): string => `${RUTA}/ambiente-${g ? AMBIENTE[g] : 'general'}.webp`
