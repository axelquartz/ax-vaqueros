/**
 * Horario corto para el demo ("Abierto · hasta las 22:00", "Cerrado · abre a las 13:00") a partir del horario escrito en texto libre del negocio.
 * Entiende rangos de días ("lunes a jueves", "viernes y sábado", "todos los días") con uno o dos tramos de horas ("9:00 am–3:00 pm", "13 a 22"). Si no logra leerlo
 * con seguridad devuelve null: nunca se inventa un horario.
 */
const DIAS = ['dom', 'lun', 'mar', 'mie', 'jue', 'vie', 'sab']
const NOMBRES = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']
const ZONA = 'America/Mexico_City'

const norm = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[–—]/g, '-').replace(/a\.\s?m\./g, 'am').replace(/p\.\s?m\./g, 'pm').replace(/\bhrs?\b\.?/g, '')
type Tramo = [number, number] // minutos desde las 0:00; si el cierre es menor o igual a la apertura, cierra al día siguiente

function dias(clausula: string): number[] {
  if (/todos los dias|diario|diariamente|cada dia/.test(clausula)) return [0, 1, 2, 3, 4, 5, 6]
  const re = /(domingo|lunes|martes|miercoles|jueves|viernes|sabado|dom|lun|mar|mie|jue|vie|sab)\w*/g
  const hallados = [...clausula.matchAll(re)].map(m => ({ d: DIAS.indexOf(m[1].slice(0, 3)), i: m.index ?? 0, fin: (m.index ?? 0) + m[0].length }))
  const out = new Set<number>()
  for (let k = 0; k < hallados.length; k++) {
    const h = hallados[k], sig = hallados[k + 1]
    const entre = sig ? clausula.slice(h.fin, sig.i) : ''
    if (sig && /^\s*(?:a|al|-|hasta)\s*$/.test(entre)) { for (let d = h.d; ; d = (d + 1) % 7) { out.add(d); if (d === sig.d) break } k++ } else out.add(h.d)
  }
  return [...out]
}

function tramos(clausula: string): Tramo[] {
  const re = /(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\s*(?:a|al|-|hasta)\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/g
  const out: Tramo[] = []
  for (const m of clausula.matchAll(re)) {
    let h1 = Number(m[1]), h2 = Number(m[4])
    const m1 = Number(m[2] ?? 0), m2 = Number(m[5] ?? 0), s1 = m[3], s2 = m[6]
    if (h1 > 24 || h2 > 24 || m1 > 59 || m2 > 59) continue
    if (s1 === 'pm' && h1 < 12) h1 += 12; if (s1 === 'am' && h1 === 12) h1 = 0
    if (s2 === 'pm' && h2 < 12) h2 += 12; if (s2 === 'am' && h2 === 12) h2 = 0
    out.push([h1 * 60 + m1, h2 * 60 + m2])
  }
  return out
}

/** día de la semana (0 = domingo) → tramos de ese día; null si no se pudo leer. */
export function leerHorario(texto: string): Map<number, Tramo[]> | null {
  const clausulas = norm(texto).split(/[;,.\n]/).map(c => c.trim()).filter(Boolean)
  const conHoras = clausulas.filter(c => tramos(c).length)
  if (!conHoras.length) return null
  const conDias = conHoras.filter(c => dias(c).length)
  const mapa = new Map<number, Tramo[]>()
  const poner = (d: number, t: Tramo[]) => mapa.set(d, [...(mapa.get(d) ?? []), ...t])
  if (conDias.length) for (const c of conDias) for (const d of dias(c)) poner(d, tramos(c))
  else if (conHoras.length === 1) for (let d = 0; d < 7; d++) poner(d, tramos(conHoras[0]))
  else return null
  return mapa.size ? mapa : null
}

const hora = (min: number) => { const m = ((min % 1440) + 1440) % 1440; return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}` }

export interface HorarioCorto { abierto: boolean; texto: string }

export function horarioCorto(texto: string, ahora: Date = new Date(), zona: string = ZONA): HorarioCorto | null {
  const mapa = leerHorario(texto)
  if (!mapa) return null
  const p = new Intl.DateTimeFormat('en-US', { timeZone: zona, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(ahora)
  const get = (t: string) => p.find(x => x.type === t)?.value ?? ''
  const dia = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'))
  const min = Number(get('hour')) * 60 + Number(get('minute'))
  if (dia < 0) return null
  // ¿abierto ahora? tramos de hoy, y los de ayer que cierran después de la medianoche
  for (const [a, b] of mapa.get(dia) ?? []) {
    if (b > a ? min >= a && min < b : min >= a) return { abierto: true, texto: `Abierto · hasta las ${hora(b)}` }
  }
  for (const [a, b] of mapa.get((dia + 6) % 7) ?? []) if (b <= a && min < b) return { abierto: true, texto: `Abierto · hasta las ${hora(b)}` }
  // cerrado: la próxima apertura (hoy, mañana o el día que toque)
  const hoy = (mapa.get(dia) ?? []).map(t => t[0]).filter(a => a > min).sort((x, y) => x - y)[0]
  if (hoy !== undefined) return { abierto: false, texto: `Cerrado · abre a las ${hora(hoy)}` }
  for (let k = 1; k <= 7; k++) {
    const d = (dia + k) % 7, primera = (mapa.get(d) ?? []).map(t => t[0]).sort((x, y) => x - y)[0]
    if (primera !== undefined) return { abierto: false, texto: `Cerrado · abre ${k === 1 ? 'mañana' : `el ${NOMBRES[d]}`} a las ${hora(primera)}` }
  }
  return null
}
