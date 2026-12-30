import type { Catalogo, Pieza } from '@/tienda-muestra/tipos'

/** Quita acentos y mayúsculas para comparar ("Ágata" encuentra "agata"). */
export const normalizar = (t: string): string => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()

const palabras = (t: string) => normalizar(t).split(/[^a-z0-9ñ]+/).filter(Boolean)

/**
 * Busca piezas por nombre, descripción, materiales, colección y variantes. Todas las palabras tienen que aparecer (en cualquier orden);
 * se ordena por dónde aparecen: el nombre pesa más que los materiales y estos más que la descripción. Sin texto, no hay resultados.
 */
export function buscarPiezas(cat: Catalogo, consulta: string, max = 60): Pieza[] {
  const q = palabras(consulta)
  if (!q.length) return []
  const colecciones = new Map(cat.colecciones.map(c => [c.id, normalizar(c.nombre)]))
  const puntuadas: { p: Pieza; puntos: number; orden: number }[] = []
  cat.piezas.forEach((p, orden) => {
    const campos = {
      nombre: normalizar(p.nombre),
      materiales: normalizar([...p.materiales, ...p.variantes.map(v => v.etiqueta), colecciones.get(p.coleccion) ?? ''].join(' ')),
      texto: normalizar([p.descripcion, ...(p.detalle ?? [])].join(' ')),
    }
    let puntos = 0
    for (const w of q) {
      const peso = campos.nombre.includes(w) ? 6 : campos.materiales.includes(w) ? 3 : campos.texto.includes(w) ? 1 : 0
      if (!peso) return // falta una palabra: no es resultado
      puntos += peso
    }
    if (campos.nombre.startsWith(q[0])) puntos += 2
    puntuadas.push({ p, puntos, orden })
  })
  return puntuadas.sort((a, b) => b.puntos - a.puntos || a.orden - b.orden).slice(0, max).map(x => x.p)
}

/** Piezas que acompañan a una: dos de su misma colección y el resto de otras (para descubrir), sin repetirla; en el orden del catálogo. */
export function piezasSugeridas(cat: Catalogo, pieza: Pick<Pieza, 'id' | 'coleccion'>, cuantas = 4): Pieza[] {
  const otras = cat.piezas.filter(p => p.id !== pieza.id)
  const mismas = otras.filter(p => p.coleccion === pieza.coleccion).slice(0, Math.min(2, cuantas))
  const resto = otras.filter(p => !mismas.includes(p))
  return [...mismas, ...resto.filter(p => p.coleccion !== pieza.coleccion), ...resto.filter(p => p.coleccion === pieza.coleccion)].slice(0, cuantas)
}
