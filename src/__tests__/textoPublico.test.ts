import { describe, expect, it } from 'vitest'
import { limpiarNotas } from '@/lib/textoPublico'
import { horarioCorto, leerHorario } from '@/lib/horarioCorto'

describe('ninguna nota de fuente llega al demo', () => {
  it('quita paréntesis y cláusulas de nota del horario (caso La Hermana María y K Grill)', () => {
    const a = 'Lunes a domingo de 13:00 a 22:00 (según su sitio; la ficha de Wanderlog muestra otro horario, por eso conviene verificarlo)'
    expect(limpiarNotas(a)).toBe('Lunes a domingo de 13:00 a 22:00')
    const b = 'Sucursal Av. México: lunes a jueves de 13:00 a 22:00, viernes y sábado de 13:00 a 23:00 (según un listado de terceros; puede estar desactualizado).'
    expect(limpiarNotas(b)).toBe('Sucursal Av. México: lunes a jueves de 13:00 a 22:00, viernes y sábado de 13:00 a 23:00')
    expect(limpiarNotas('Lunes a viernes 9:00 a 18:00. Según su sitio; la ficha de Google muestra otro horario.')).toBe('Lunes a viernes 9:00 a 18:00')
    expect(limpiarNotas('No encontrado: complétalo')).toBe('')
  })
  it('deja intacto lo que no es una nota', () => {
    for (const t of ['Lunes a domingo 9:00 a 21:00', 'Av. México 2944 (junto al parque), Guadalajara', 'Parrilla coreana con buffet de cortes de res y cerdo']) expect(limpiarNotas(t)).toBe(t)
  })
  it('en textos largos (historia) solo quita lo que nombra una fuente y respeta frases legítimas', () => {
    const h = 'Nació en 1998 en Zapopan. Según cuentan sus dueños, empezaron con un carrito. Su ficha de Wanderlog dice otra cosa.'
    expect(limpiarNotas(h, false)).toBe('Nació en 1998 en Zapopan. Según cuentan sus dueños, empezaron con un carrito.')
  })
})

// 2026-12-28 es lunes. México (Guadalajara) está en UTC-6 todo el año.
const lunes = (h: number, m = 0) => new Date(Date.UTC(2026, 11, 28, h + 6, m))
describe('horario corto', () => {
  const kgrill = 'Sucursal Av. México: lunes a jueves de 13:00 a 22:00, viernes y sábado de 13:00 a 23:00, domingo de 13:00 a 20:00'
  it('abierto: hasta qué hora; cerrado: cuándo abre', () => {
    expect(horarioCorto(kgrill, lunes(15))).toEqual({ abierto: true, texto: 'Abierto · hasta las 22:00' })
    expect(horarioCorto(kgrill, lunes(9))).toEqual({ abierto: false, texto: 'Cerrado · abre a las 13:00' })
    expect(horarioCorto(kgrill, lunes(22, 30))?.texto).toBe('Cerrado · abre mañana a las 13:00')
  })
  it('lunes a domingo y "todos los días"; un solo tramo sin días', () => {
    expect(horarioCorto('Lunes a domingo 9:00 a 21:00', lunes(12))?.texto).toBe('Abierto · hasta las 21:00')
    expect(horarioCorto('Todos los días de 9 a 21', lunes(12))?.texto).toBe('Abierto · hasta las 21:00')
    expect(horarioCorto('Horario de ejemplo: todos los días de 9:00 a 21:00.', lunes(22))?.texto).toBe('Cerrado · abre mañana a las 9:00')
  })
  it('am/pm, varios días con tramos distintos y la nota de almuerzo sin día no pisa nada (Los Jates)', () => {
    const jates = 'Lunes 9:00 am–3:00 pm; martes a sábado 9:00 am–11:00 pm; domingo 6:00 pm–11:00 pm. Almuerzo de 9:00 a 12:30.'
    expect(horarioCorto(jates, lunes(10))?.texto).toBe('Abierto · hasta las 15:00')
    expect(horarioCorto(jates, lunes(16))?.texto).toBe('Cerrado · abre mañana a las 9:00')
  })
  it('cierra pasada la medianoche', () => {
    const noche = 'Viernes y sábado de 20:00 a 02:00'
    const sabado1am = new Date(Date.UTC(2026, 11, 26, 1 + 6, 0)) // sábado 26 a la 1:00 (viene del viernes)
    expect(horarioCorto(noche, sabado1am)?.texto).toBe('Abierto · hasta las 2:00')
    expect(horarioCorto(noche, new Date(Date.UTC(2026, 11, 28, 1 + 6)))?.texto).toBe('Cerrado · abre el viernes a las 20:00')
  })
  it('si no se entiende, null (nunca se inventa)', () => {
    for (const t of ['', 'Consulta nuestras redes', 'Sábados y domingos', 'Abierto por la tarde']) expect(horarioCorto(t, lunes(12)), t).toBeNull()
    expect(leerHorario('Lunes 9 a 15; martes 10 a 16')?.size).toBe(2)
  })
})
