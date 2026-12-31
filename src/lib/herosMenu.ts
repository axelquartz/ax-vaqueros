/**
 * Portadas y franjas de ambiente genéricas (de muestra) para los demos de menú sin foto propia: public/images/heros/menus/.
 * El giro se deduce del texto del propio negocio (nombre, qué vende, categorías y platillos de su carta); si no se reconoce, se usa el interior general.
 * Solo para demos de prospecto: la tienda real nunca muestra fotos de muestra.
 */
export const GIROS_MENU = ['cortes', 'tacos', 'pizza', 'hamburguesas', 'sushi', 'alitas', 'cafe', 'postres'] as const
export type GiroMenu = (typeof GIROS_MENU)[number]

const PALABRAS: Record<GiroMenu, RegExp> = {
  cortes: /\b(cortes?|carnicer[ií]a|asador|steak|ribeye|arrachera|t-?bone|picanha|parrilla|costill(?:a|ar)|filete|angus|wagyu)\b/gi,
  tacos: /\b(tacos?|taquer[ií]a|carnitas|birria|pastor|barbacoa|quesadillas?|tortas? ahogadas?|gorditas?|tlayudas?|cochinita|mariscos?)\b/gi,
  pizza: /\b(pizzas?|pizzer[ií]a|calzone|focaccia|pasta|italian[oa])\b/gi,
  hamburguesas: /\b(hamburguesas?|burgers?|hot ?dogs?|sandwich(?:es)?|papas)\b/gi,
  sushi: /\b(sushi|rolls?|ramen|sashimi|nigiri|japon[eé]s[a]?|poke|teriyaki|culichi)\b/gi,
  alitas: /\b(alitas?|wings?|boneless|pollo (?:asado|frito)|banderillas?)\b/gi,
  cafe: /\b(caf[eé]s?|cafeter[ií]a|espresso|capuchino|latte|desayunos?|panader[ií]a|croissants?|brunch|t[eé]s?)\b/gi,
  postres: /\b(postres?|reposter[ií]a|pasteler[ií]a|helader[ií]a|helados?|pasteles?|cheesecake|brownies?|galletas?|donas?|dulcer[ií]a|crepas?)\b/gi,
}

const cuenta = (texto: string, g: GiroMenu) => (texto.match(PALABRAS[g]) ?? []).length

/** Giro del menú a partir de su texto. El nombre y lo que dice vender pesan el triple que las categorías y los platillos. null si nada coincide. */
export function giroDeMenu(p: { nombre?: string; vende?: string; categorias?: string[]; platillos?: string[] }): GiroMenu | null {
  const fuerte = `${p.nombre ?? ''} ${p.vende ?? ''}`
  const suave = `${(p.categorias ?? []).join(' ')} ${(p.platillos ?? []).join(' ')}`
  let mejor: GiroMenu | null = null, max = 0
  for (const g of GIROS_MENU) {
    const puntos = cuenta(fuerte, g) * 3 + cuenta(suave, g)
    if (puntos > max) { max = puntos; mejor = g }
  }
  return mejor
}

const RUTA = '/images/heros/menus'
/** Portada de muestra del giro; sin giro reconocido, el interior general. */
export const portadaDeMenu = (g: GiroMenu | null): string => (g ? `${RUTA}/portada-${g}.webp` : `${RUTA}/ambiente-general.webp`)

/** Franja de ambiente del pie según el giro: comida de barra o casual, cocina abierta, café y postres en terraza; en los cortes y sin giro, el interior. */
const AMBIENTE: Record<GiroMenu, 'general' | 'barra' | 'cocina' | 'terraza'> = { cortes: 'general', tacos: 'cocina', pizza: 'cocina', hamburguesas: 'barra', sushi: 'barra', alitas: 'barra', cafe: 'terraza', postres: 'terraza' }
export const ambienteDeMenu = (g: GiroMenu | null): string => `${RUTA}/ambiente-${g ? AMBIENTE[g] : 'general'}.webp`
