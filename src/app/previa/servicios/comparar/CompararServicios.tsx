'use client'

import { Comparador } from '@/app/previa/comparar/Comparador'
import { partesDeHashServicios } from '@/lib/previaDemo'

const OPCIONES = [{ id: 'carbon', nombre: 'Carbón (oscuro)' }, { id: 'marfil', nombre: 'Marfil (claro)' }, { id: 'medianoche', nombre: 'Medianoche (azul oscuro)' }]
const leer = (hash: string) => { const h = partesDeHashServicios(hash); return h ? { p: h.p, s: h.s } : null }

export function CompararServicios() {
  return <Comparador ruta="/previa/servicios" opciones={OPCIONES} titulo="Compara los temas de la página" que="cada tema" leer={leer} etiquetaSugerido="predeterminado" />
}
