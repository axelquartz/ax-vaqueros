/**
 * Ninguna nota interna de investigación debe llegar a un demo: "(según su sitio; la ficha de Wanderlog muestra otro horario…)", "según un listado de terceros; puede estar
 * desactualizado", "no encontrado", etc. Esas notas son para quien revisa el demo en AxOps (donde se ven junto a su fuente), no para el cliente final.
 * `limpiarNotas` quita paréntesis y cláusulas que parecen notas de fuente; en datos duros (horario, dirección, qué vende) es estricto y en textos largos (historia) solo
 * quita lo que claramente nombra una fuente, para no recortar frases legítimas ("según cuentan sus dueños…").
 */
const NOTA_ESTRICTA = /seg[uú]n|fuente|wanderlog|google|ficha|listado|terceros?|desactualiz|verific|confirm(?:a|ar|ado)|opentable|tripadvisor|yelp|instagram|facebook|rappi|uber|didi|apps? de reparto|p[aá]gina|sitio|muestra otro|puede (?:estar|variar|cambiar|diferir)|no se encontr|no encontrad|compl[eé]tal|sin datos|aproximad|revisa|pendiente|dato interno/i
const NOTA_SUAVE = /wanderlog|opentable|tripadvisor|yelp|google maps|ficha de|listado de terceros|seg[uú]n (?:su|el|la|un|una) (?:sitio|p[aá]gina|ficha|listado)|fuente:|no se encontr[oó]|no encontrad|compl[eé]tal/i

export function limpiarNotas(texto: string, estricto = true): string {
  const marca = estricto ? NOTA_ESTRICTA : NOTA_SUAVE
  // 1) paréntesis y corchetes que parecen notas
  let t = (texto ?? '').replace(/[([{][^)\]}]*[)\]}]/g, m => (marca.test(m) ? '' : m))
  // 2) cláusulas (separadas por ; o por punto y espacio) que parecen notas
  const partes = t.split(/(;\s+|\.\s+(?=[A-ZÁÉÍÓÚÑ¿¡])|\n+)/)
  const salida: string[] = []
  for (let i = 0; i < partes.length; i += 2) {
    const cuerpo = partes[i], sep = partes[i + 1] ?? ''
    if (cuerpo.trim() && marca.test(cuerpo)) continue
    salida.push(cuerpo, sep)
  }
  t = salida.join('')
  const fin = estricto ? /[\s,;:.\-–—]+$/ : /[\s,;:\-–—]+$/
  return t.replace(/\s{2,}/g, ' ').replace(/\s+([,.;:])/g, '$1').replace(/^[\s,;:.\-–—]+/, '').replace(fin, '').trim()
}
